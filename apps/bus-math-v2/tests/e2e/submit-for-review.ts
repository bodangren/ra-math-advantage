import { expect, type Dialog, type Page } from "@playwright/test";

// Some fixtures intentionally leave optional fields empty.
export async function submitForReview(page: Page) {
  const confirm = async (dialog: Dialog) => {
    if (
      dialog.type() !== "confirm" ||
      !/^Submit with [1-9]\d* empty cells?\?/.test(dialog.message())
    ) {
      await dialog.dismiss();
      throw new Error("Unexpected dialog during workbook submission.");
    }
    expect(dialog.message()).toMatch(/Attempt \d+ of \d+/);
    await dialog.accept();
  };
  page.on("dialog", confirm);
  try {
    await page.getByRole("button", { name: "Submit for review" }).click();
  } finally {
    page.off("dialog", confirm);
  }
}
