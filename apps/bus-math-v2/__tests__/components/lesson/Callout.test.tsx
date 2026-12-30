import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Callout } from "@/components/lesson/Callout";

it("marks a static tip as a note and wraps inline formulas", () => {
  render(<Callout variant="tip" content="Try `=IF(AND(COUNT($B2)=1,$B2>=0),1,0)`." />);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  const note = screen.getByRole("note", { name: "Tip" });
  expect(note.querySelector("code")?.closest(".prose")).toHaveClass(
    "prose-code:[overflow-wrap:anywhere]",
  );
});

it("uses the theme text on lesson table headings", () => {
  render(<Callout variant="example" content={"| Account |\n| --- |\n| Cash |"} />);
  expect(screen.getByRole("columnheader").closest("thead")).toHaveClass("text-foreground");
});
