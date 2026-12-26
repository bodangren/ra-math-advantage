import { expect, type Locator } from "@playwright/test";

// Let Chrome resolve the theme colors, including OKLCH, to sRGB.
export async function checkContrast(text: Locator) {
  const ratio = await text.evaluate((el) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    const light = (color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    };
    let box = el;
    while (box.parentElement && getComputedStyle(box).backgroundColor === "rgba(0, 0, 0, 0)")
      box = box.parentElement;
    // Paint the background first. A translucent label must be measured on its actual surface.
    const bg = light(getComputedStyle(box).backgroundColor);
    const fg = light(getComputedStyle(el).color);
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  });
  expect(ratio, await text.innerText()).toBeGreaterThanOrEqual(4.5);
}
