import { beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";

let css = "";

beforeAll(async () => {
  css = await (await app.request("/static/style.css")).text();
});

describe("static/style.css responsiveness", () => {
  it("defines theme values as CSS custom properties", () => {
    expect(css).toMatch(/:root\s*{[^}]*--[\w-]+:/s);
  });

  it("uses fluid sizing", () => {
    expect(css).toContain("clamp(");
  });

  it("caps media at the container width", () => {
    expect(css).toMatch(/img[^{]*{[^}]*max-width:\s*100%/s);
  });

  it("sets no fixed-pixel width on layout elements", () => {
    expect(css).not.toMatch(/(^|[;{\s])(min-|max-)?width:\s*\d+px/m);
  });
});
