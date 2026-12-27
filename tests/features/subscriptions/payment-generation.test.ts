import {
  afterAll,
  beforeEach,
  describe,
  expect,
  mock,
  setSystemTime,
  test,
} from "bun:test";

interface PaymentRow {
  billingMonth: string;
  amount: number;
}

let subscription: Record<string, unknown>;
let existingPayments: { memberId: string; billingMonth: string }[] = [];
let created: PaymentRow[] = [];

const member = { id: "member-1", shareAmount: 300 };

mock.module("@/lib/database", () => ({
  db: {
    subscription: {
      findUnique: async () => subscription,
      findFirst: async () => subscription,
    },
    subscriptionMember: {
      create: async ({ data }: { data: Record<string, unknown> }) => ({
        ...data,
        id: member.id,
      }),
    },
    subscriptionPayment: {
      findMany: async () => existingPayments,
      createMany: async ({ data }: { data: PaymentRow[] }) => {
        created.push(...data);
        return { count: data.length };
      },
      upsert: async ({ create }: { create: PaymentRow }) => {
        created.push(create);
        return create;
      },
    },
  },
}));

const { generateMissingPayments } =
  await import("@/features/subscriptions/services/subscription.server");
const { generateNextMonthPayments } =
  await import("@/features/subscriptions/services/payment.server");
const { addMember } =
  await import("@/features/subscriptions/services/member.server");

const actor = { userId: "owner-1", isAdmin: true };

function givenSubscription(
  billingCycle: "MONTHLY" | "YEARLY",
  startDate: Date,
) {
  subscription = {
    id: "sub-1",
    billingCycle,
    startDate,
    billingDay: 15,
    members: [member],
  };
}

const createdMonths = () => created.map((row) => row.billingMonth);

beforeEach(() => {
  created = [];
  existingPayments = [];
  setSystemTime(new Date(2026, 4, 10));
});

afterAll(() => {
  setSystemTime();
  mock.restore();
});

describe("generateMissingPayments", () => {
  test("bills a yearly plan once per year at the full share", async () => {
    givenSubscription("YEARLY", new Date(2025, 2, 15));
    expect(await generateMissingPayments("sub-1")).toBe(2);
    expect(createdMonths()).toEqual(["2025-03", "2026-03"]);
    expect(created.map((row) => row.amount)).toEqual([300, 300]);
  });

  test("does not bill a yearly month twice", async () => {
    givenSubscription("YEARLY", new Date(2025, 2, 15));
    existingPayments = [{ memberId: member.id, billingMonth: "2025-03" }];
    await generateMissingPayments("sub-1");
    expect(createdMonths()).toEqual(["2026-03"]);
  });

  test("still bills a monthly plan every month", async () => {
    givenSubscription("MONTHLY", new Date(2026, 2, 15));
    await generateMissingPayments("sub-1");
    expect(createdMonths()).toEqual(["2026-03", "2026-04", "2026-05"]);
  });
});

describe("generateNextMonthPayments", () => {
  test("bills a yearly plan when next month is the renewal month", async () => {
    givenSubscription("YEARLY", new Date(2025, 5, 15));
    expect(await generateNextMonthPayments("sub-1", actor)).toBe(1);
    expect(createdMonths()).toEqual(["2026-06"]);
  });

  test("creates nothing for a yearly plan in other months", async () => {
    givenSubscription("YEARLY", new Date(2025, 2, 15));
    expect(await generateNextMonthPayments("sub-1", actor)).toBe(0);
    expect(created).toEqual([]);
  });

  test("still bills a monthly plan", async () => {
    givenSubscription("MONTHLY", new Date(2025, 2, 15));
    expect(await generateNextMonthPayments("sub-1", actor)).toBe(1);
    expect(createdMonths()).toEqual(["2026-06"]);
  });
});

describe("addMember", () => {
  const input = { subscriptionId: "sub-1", name: "A", shareAmount: 300 };

  test("bills a yearly plan only in renewal months since joining", async () => {
    givenSubscription("YEARLY", new Date(2025, 2, 15));
    await addMember({ ...input, joinedAt: new Date(2026, 0, 5) });
    expect(createdMonths()).toEqual(["2026-03"]);
  });

  test("does not bill before a yearly plan starts", async () => {
    givenSubscription("YEARLY", new Date(2027, 4, 15));
    await addMember({ ...input, joinedAt: new Date(2026, 4, 5) });
    expect(created).toEqual([]);
  });
});
