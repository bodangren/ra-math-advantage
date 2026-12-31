import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AuthProvider } from "../auth/AuthProvider";
import { LogoutButton } from "../components/LogoutButton";

afterEach(() => {
  vi.unstubAllGlobals();
  document.cookie = "app-signed-out-at=; max-age=0; path=/";
  document.documentElement.hidden = false;
});

async function setup() {
  const send = vi.fn().mockResolvedValueOnce(
    Response.json({
      authenticated: true,
      user: { id: "a" },
      profile: { id: "a", role: "teacher" },
    }),
  );
  vi.stubGlobal("fetch", send);
  render(
    <AuthProvider>
      <LogoutButton />
    </AuthProvider>,
  );
  await screen.findByRole("button");
  return send;
}

it.each(["server", "offline", "unexpected"])(
  "reports a %s failure and allows a retry",
  async (kind) => {
    const send = await setup();
    if (kind === "offline") send.mockRejectedValueOnce(new Error("offline"));
    else
      send.mockResolvedValueOnce(
        Response.json({ ok: false }, { status: kind === "server" ? 503 : 200 }),
      );
    fireEvent.click(screen.getByRole("button"));
    expect((await screen.findByRole("alert")).textContent).toContain("Could not sign out");
    expect(document.documentElement.hidden).toBe(false);
    expect(screen.getByRole("button").hasAttribute("disabled")).toBe(false);
  },
);

it("keeps the session and sends no logout if the user cancels the unsaved work warning", async () => {
  const send = await setup();
  const confirm = vi.fn(() => false);
  vi.stubGlobal("confirm", confirm);
  window.addEventListener("beforeunload", (e) => e.preventDefault(), { once: true });
  fireEvent.click(screen.getByRole("button"));
  expect(confirm).toHaveBeenCalledOnce();
  expect(send).toHaveBeenCalledTimes(1);
});

it("covers the entire document before the browser saves it for history", async () => {
  await setup();
  fireEvent(window, new PageTransitionEvent("pagehide", { persisted: true }));
  expect(document.documentElement.hidden).toBe(true);
});

it.each(["focus", "visibilitychange", "pageshow"])(
  "refuses an old document on %s even after another login",
  async (kind) => {
    await setup();
    const replace = vi.fn();
    vi.stubGlobal("location", { replace });
    document.cookie = "app-signed-out-at=" + Date.now() + "; path=/";
    if (kind === "pageshow") {
      fireEvent(window, new PageTransitionEvent("pagehide", { persisted: true }));
      fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));
    } else fireEvent(kind === "visibilitychange" ? document : window, new Event(kind));
    expect(document.documentElement.hidden).toBe(true);
    expect(replace).toHaveBeenCalledWith("/");
  },
);

it("replaces the document and signals other tabs only after a successful response", async () => {
  const send = await setup();
  const replace = vi.fn();
  vi.stubGlobal("location", { replace });
  send.mockResolvedValueOnce(Response.json({ ok: true }));
  fireEvent.click(screen.getByRole("button"));
  await vi.waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith("/"));
  expect(document.documentElement.hidden).toBe(true);
  expect(document.cookie).toContain("app-signed-out-at=");
});

it("covers a late private page even when session lookup fails and storage is full", async () => {
  const replace = vi.fn();
  vi.stubGlobal("location", { replace });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
  vi.stubGlobal("localStorage", {
    getItem: () => null,
    setItem: () => {
      throw new Error("Full");
    },
  });
  document.cookie = "app-signed-out-at=" + Date.now() + "; path=/";
  render(<AuthProvider>Private data</AuthProvider>);
  await vi.waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith("/"));
  expect(document.documentElement.hidden).toBe(true);
});

it("asks once before sign-out and does not ask again after the cookie clears", async () => {
  const send = await setup();
  const confirm = vi.fn(() => true);
  const replace = vi.fn();
  vi.stubGlobal("location", { replace });
  vi.stubGlobal("confirm", confirm);
  send.mockResolvedValueOnce(Response.json({ ok: true }));
  const warn = (event: Event) => event.preventDefault();
  window.addEventListener("beforeunload", warn);
  try {
    fireEvent.click(screen.getByRole("button"));
    await vi.waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith("/"));
    expect(confirm).toHaveBeenCalledOnce();
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(true);
  } finally {
    window.removeEventListener("beforeunload", warn);
  }
});
