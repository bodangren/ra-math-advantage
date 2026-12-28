import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { LocalTime } from "@/components/student/LocalTime";

it("shows the local time after the server page loads", () => {
  const at = Date.UTC(2026, 11, 28, 21, 40);
  expect(renderToString(<LocalTime at={at} />)).toContain("2026-12-28 21:40 UTC");
  render(<LocalTime at={at} />);
  const local = new Date(at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  // The time format can use a narrow space.
  const time = screen.getByText((_, element) => element?.textContent === local, {
    selector: "time",
  });
  expect(time).toHaveAttribute("dateTime", "2026-12-28T21:40:00.000Z");
});
