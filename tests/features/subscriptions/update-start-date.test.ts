import { afterAll, beforeEach, expect, mock, test } from "bun:test";

let updates: Record<string, unknown>[] = [];

mock.module("@/lib/auth/auth", () => ({
  getServerAuthSession: async () => ({
    user: { id: "admin-1" },
    isAdmin: true,
  }),
}));
mock.module("@/lib/database", () => ({
  db: {
    subscription: {
      update: async ({ data }: { data: Record<string, unknown> }) => {
        updates.push(data);
        return data;
      },
    },
  },
}));

const { PATCH } = await import("@/routes/api/subscriptions/$subscriptionId");

const patch = (body: unknown) =>
  PATCH(
    new Request("http://localhost/api/subscriptions/sub-1", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  updates = [];
});

afterAll(() => {
  mock.restore();
});

test("saves an edited start date", async () => {
  const response = await patch({ startDate: "2025-03-15T00:00:00.000Z" });
  expect(response.status).toBe(200);
  expect(updates).toEqual([{ startDate: new Date("2025-03-15T00:00:00Z") }]);
});

test("leaves the start date alone when it is not sent", async () => {
  await patch({ name: "Netflix" });
  expect(updates).toEqual([{ name: "Netflix" }]);
});

test("rejects an invalid start date", async () => {
  const response = await patch({ startDate: "not-a-date" });
  expect(response.status).toBe(400);
  expect(updates).toEqual([]);
});
