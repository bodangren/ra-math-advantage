import { readFileSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

it("uses local files for all course fonts", () => {
  const css = readFileSync("app/globals.css", "utf8");
  expect(css).not.toContain("googleapis.com");
  for (const name of ["dm-sans", "lora", "lora-italic", "fira-code"]) {
    expect(css).toContain("/fonts/" + name + ".ttf");
    expect(statSync("public/fonts/" + name + ".ttf").size).toBeGreaterThan(0);
  }
});
it("keeps touch controls at least 44 pixels high and icon buttons as wide", () => {
  render(
    <>
      <Button size="sm">Submit</Button>
      <Button size="icon" aria-label="Help" />
      <Input />
    </>,
  );
  for (const control of [...screen.getAllByRole("button"), screen.getByRole("textbox")])
    expect(control).toHaveClass("pointer-coarse:min-h-11");
  expect(screen.getByRole("button", { name: "Help" })).toHaveClass("pointer-coarse:min-w-11");
});
