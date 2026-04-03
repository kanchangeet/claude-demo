import { test, expect, describe } from "vitest";
import config from "../../components.json";

describe("components.json", () => {
  test("uses new-york style", () => {
    expect(config.style).toBe("new-york");
  });

  test("has RSC and TSX enabled", () => {
    expect(config.rsc).toBe(true);
    expect(config.tsx).toBe(true);
  });

  test("tailwind points to correct css file", () => {
    expect(config.tailwind.css).toBe("src/app/globals.css");
  });

  test("tailwind uses neutral base color with css variables", () => {
    expect(config.tailwind.baseColor).toBe("neutral");
    expect(config.tailwind.cssVariables).toBe(true);
  });

  test("aliases resolve to correct paths", () => {
    expect(config.aliases.components).toBe("@/components");
    expect(config.aliases.utils).toBe("@/lib/utils");
    expect(config.aliases.ui).toBe("@/components/ui");
    expect(config.aliases.lib).toBe("@/lib");
    expect(config.aliases.hooks).toBe("@/hooks");
  });

  test("uses lucide icon library", () => {
    expect(config.iconLibrary).toBe("lucide");
  });
});
