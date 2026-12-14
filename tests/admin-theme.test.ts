import { describe, expect, it } from "vitest";
import { scale } from "../scripts/admin-theme.mjs";

describe("The admin theme's colour scales", () => {
  it("keeps pinned colours and blends the steps between them", () => {
    const s = scale([
      [0, "#000000"],
      [500, "#646464"],
      [1000, "#FFFFFF"],
    ]);
    expect(Object.keys(s)).toHaveLength(21);
    expect(s[0]).toBe("#000000");
    expect(s[250]).toBe("#323232");
    expect(s[500]).toBe("#646464");
    expect(s[1000]).toBe("#ffffff");
  });

  it("refuses a scale without both ends", () => {
    expect(() => scale([[50, "#000000"], [1000, "#ffffff"]])).toThrow();
  });
});
