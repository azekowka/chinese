import { describe, expect, it } from "vitest";
import { BUILD_ITEMS } from "@/data/drills";

const sorted = (a: string[]) => [...a].sort().join("|");

describe("QA 1 — sentence builder alternatives use exactly the same tiles", () => {
  it("has 45 items", () => expect(BUILD_ITEMS.length).toBe(45));
  for (const item of BUILD_ITEMS) {
    it(`${item.id}: ${item.orders[0].join("")}`, () => {
      expect(item.orders[0].length).toBeGreaterThan(1);
      for (const alt of item.orders.slice(1)) expect(sorted(alt)).toBe(sorted(item.orders[0]));
      for (const t of item.orders[0]) expect(t.trim()).toBe(t);
      expect(item.orders[0].every(Boolean)).toBe(true);
    });
  }
});
