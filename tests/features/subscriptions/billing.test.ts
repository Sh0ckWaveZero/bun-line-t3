import { describe, expect, test } from "bun:test";
import { calculateMonthlyTotal } from "@/features/subscriptions/helpers";

describe("calculateMonthlyTotal", () => {
  test("counts monthly prices in full", () => {
    expect(
      calculateMonthlyTotal([
        { billingCycle: "MONTHLY", totalPrice: 419 },
        { billingCycle: "MONTHLY", totalPrice: 99.5 },
      ]),
    ).toBe(518.5);
  });

  test("spreads yearly prices over 12 months", () => {
    expect(
      calculateMonthlyTotal([
        { billingCycle: "MONTHLY", totalPrice: 300 },
        { billingCycle: "YEARLY", totalPrice: 1200 },
      ]),
    ).toBe(400);
  });

  test("rounds the total, not each subscription", () => {
    // 100 / 12 = 8.333...; three of them make exactly 25, not 24.99
    expect(
      calculateMonthlyTotal(
        Array.from({ length: 3 }, () => ({
          billingCycle: "YEARLY" as const,
          totalPrice: 100,
        })),
      ),
    ).toBe(25);
  });

  test("returns 0 with no subscriptions", () => {
    expect(calculateMonthlyTotal([])).toBe(0);
  });
});
