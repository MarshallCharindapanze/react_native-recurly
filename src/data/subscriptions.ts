export type BillingCycle = "monthly" | "yearly";

export type Subscription = {
  id: string;
  name: string;
  plan: string;
  category: string;
  /** Price per billing cycle, in `currency`. */
  price: number;
  currency: string;
  billingCycle: BillingCycle;
  /** Day of the month the subscription renews on (1–28). */
  billingDay: number;
  /** First payment date, YYYY-MM-DD. Used for "total spent". */
  startDate: string;
  /** Brand-ish colour used for the avatar. */
  color: string;
};

// Sample prices and start dates — adjust them to what you actually pay.
export const SUBSCRIPTIONS: Subscription[] = [
  {
    id: "claude",
    name: "Claude",
    plan: "Pro",
    category: "AI assistant",
    price: 20,
    currency: "USD",
    billingCycle: "monthly",
    billingDay: 5,
    color: "#D97757",
    startDate: "2025-06-05",
  },
  {
    id: "dstv",
    name: "DStv",
    plan: "Compact",
    category: "TV & streaming",
    price: 30,
    currency: "USD",
    billingCycle: "monthly",
    billingDay: 1,
    color: "#0072CE",
    startDate: "2024-01-01",
  },
  {
    id: "myliquid",
    name: "MyLiquid",
    plan: "Home Fibre",
    category: "Internet",
    price: 50,
    currency: "USD",
    billingCycle: "monthly",
    billingDay: 20,
    color: "#6B2C91",
    startDate: "2023-08-20",
  },
];

export function monthlyCost(sub: Subscription) {
  return sub.billingCycle === "yearly" ? sub.price / 12 : sub.price;
}

export function nextBillingDate(sub: Subscription, from = new Date()) {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const next = new Date(today.getFullYear(), today.getMonth(), sub.billingDay);
  if (next < today) next.setMonth(next.getMonth() + 1);
  return next;
}

export function daysUntil(date: Date, from = new Date()) {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  return Math.round((date.getTime() - today.getTime()) / 86_400_000);
}

/** Subscriptions sorted by their next renewal, soonest first. */
export function upcomingRenewals(subs: Subscription[] = SUBSCRIPTIONS, from = new Date()) {
  return subs
    .map((sub) => ({ sub, date: nextBillingDate(sub, from) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Monthly spend per category, largest first. */
export function spendByCategory(subs: Subscription[] = SUBSCRIPTIONS) {
  const totals = new Map<string, number>();
  for (const sub of subs) {
    totals.set(sub.category, (totals.get(sub.category) ?? 0) + monthlyCost(sub));
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function formatMoney(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function getSubscription(id: string) {
  return SUBSCRIPTIONS.find((sub) => sub.id === id);
}

/** "May 12, 2026" */
export function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** How many payments have been made from `startDate` up to and including today. */
export function paymentsMade(sub: Subscription, from = new Date()) {
  const [y, m, d] = sub.startDate.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  if (start > today) return 0;

  const months =
    (today.getFullYear() - start.getFullYear()) * 12 + (today.getMonth() - start.getMonth());
  // The first payment is on the start date; later ones fall on `billingDay`.
  const monthlyCount = months + (today.getDate() >= sub.billingDay ? 1 : 0);
  return sub.billingCycle === "monthly"
    ? Math.max(1, monthlyCount)
    : Math.floor(months / 12) + 1;
}

export function totalSpent(sub: Subscription, from = new Date()) {
  return paymentsMade(sub, from) * sub.price;
}
