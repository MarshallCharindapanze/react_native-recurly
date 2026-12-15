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
  /** Brand-ish colour used for the avatar. */
  color: string;
};

// Sample prices — adjust them to what you actually pay.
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

export function formatMoney(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}
