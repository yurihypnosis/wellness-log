import { describe, it, expect } from "vitest";
import { createLogSchema } from "./schema";

describe("createLogSchema", () => {
  it("accepts valid input", () => {
    const result = createLogSchema.safeParse({
      health: 5,
      emotion: 3,
      memo: "少し疲れ気味",
    });
    expect(result.success).toBe(true);
  });

  it("accepts input with date", () => {
    const result = createLogSchema.safeParse({
      logged_at: "2026-06-05",
      health: 0,
      emotion: 10,
    });
    expect(result.success).toBe(true);
  });

  it("rejects health > 10", () => {
    const result = createLogSchema.safeParse({
      health: 11,
      emotion: 5,
    });
    expect(result.success).toBe(false);
  });

  it("rejects health < 0", () => {
    const result = createLogSchema.safeParse({
      health: -1,
      emotion: 5,
    });
    expect(result.success).toBe(false);
  });

  it("rejects emotion > 10", () => {
    const result = createLogSchema.safeParse({
      health: 5,
      emotion: 11,
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing required fields", () => {
    const result = createLogSchema.safeParse({
      memo: "test",
    });
    expect(result.success).toBe(false);
  });
});
