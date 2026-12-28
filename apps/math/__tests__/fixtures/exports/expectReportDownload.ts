import { fireEvent, within } from "@testing-library/react";
import { expect } from "vitest";

export function expectReportDownload(rows: HTMLElement, section: string) {
  const panel = rows.closest("details")!;
  if (!panel.open) fireEvent.click(panel.querySelector("summary")!);
  const download = within(panel).getByRole("link", {
    name: /Download the standards and MAP Growth report/,
  });
  expect(download).toHaveAttribute("href", "/api/teacher/curriculum-review");
  expect(download).toHaveAttribute("download");
  expect(download).toHaveAttribute("referrerpolicy", "no-referrer");
  expect(panel).toHaveTextContent(/answer keys.*private/i);
  expect(panel).toHaveTextContent("Student progress");
  expect(panel).toHaveTextContent(section);
}
