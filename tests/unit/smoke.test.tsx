import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("baseline project integrity", () => {
  it("contains static export output directory or next config", () => {
    expect(fs.existsSync(path.resolve(process.cwd(), "next.config.ts"))).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), "public/favicon.svg"))).toBe(true);
  });
});
