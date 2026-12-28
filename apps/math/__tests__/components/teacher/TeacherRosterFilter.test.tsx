import { render, screen } from "@testing-library/react";
import { it, expect } from "vitest";
import {
  TeacherRosterFilter,
  rosterFilter,
  rosterHref,
} from "@/components/teacher/TeacherRosterFilter";

it("uses a named class and student search with a unit-preserving reset", () => {
  const filter = rosterFilter({ classId: "c1", q: "  Zoë & Max  " });
  render(
    <TeacherRosterFilter
      classes={[
        { id: "c1", name: "Morning" },
        { id: "c2", name: "Evening" },
      ]}
      filter={filter}
      page="/teacher/gradebook"
      unit="3"
    />,
  );
  const form = screen.getByRole("search");
  expect(form).toHaveAttribute("action", "/teacher/gradebook");
  expect(screen.getByRole("combobox", { name: "Class" })).toHaveValue("c1");
  expect(screen.getByRole("searchbox", { name: "Student name or username" })).toHaveValue(
    "Zoë & Max",
  );
  expect(form.querySelector("input[name=unit]")).toHaveValue("3");
  expect(screen.getByRole("button", { name: "Apply" })).toHaveAttribute("type", "submit");
  expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
    "href",
    "/teacher/gradebook?unit=3",
  );
  expect(rosterHref("/teacher/students?id=s1#graph-confirmation", filter)).toBe(
    "/teacher/students?id=s1&classId=c1&q=Zo%C3%AB+%26+Max#graph-confirmation",
  );
});
it("draws a border on both fields outside the AP theme", () => {
  render(<TeacherRosterFilter classes={[]} filter={{}} page="/teacher/students" />);
  for (const field of [screen.getByRole("combobox"), screen.getByRole("searchbox")])
    expect(field).toHaveClass("border", "border-muted-foreground", "bg-card");
});
it("keeps a stale selection visible and provides a way back to all classes", () => {
  render(
    <TeacherRosterFilter
      classes={[{ id: "c", name: "Class A" }]}
      filter={{ classId: "gone" }}
      page="/teacher/students"
    />,
  );
  expect(screen.getByRole("alert")).toHaveTextContent(/class is unavailable/i);
  expect(screen.getByRole("combobox")).toHaveValue("gone");
  expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
    "href",
    "/teacher/students",
  );
});
it("does not append empty parameters or lose existing anchors", () => {
  expect(rosterFilter({ classId: "", q: "   " })).toEqual({});
  expect(rosterHref("/teacher/dashboard", {})).toBe("/teacher/dashboard");
  expect(rosterHref("/teacher/students#graph-confirmation", { classId: "c" })).toBe(
    "/teacher/students?classId=c#graph-confirmation",
  );
});
