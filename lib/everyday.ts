import { duration, money, num, parseNumber, rate } from "./format";

// Real-life problems, each solved the way you would explain it to a friend:
// the answer, the steps that lead to it, and a shortcut you can do in your head.

export type UnitKind = "weight" | "volume" | "count";

export interface QuantityUnit {
  id: string;
  label: string;
  kind: UnitKind;
  /** Multiply by this to get grams, millilitres or pieces. */
  toBase: number;
}

export const quantityUnits: QuantityUnit[] = [
  { id: "g", label: "g", kind: "weight", toBase: 1 },
  { id: "kg", label: "kg", kind: "weight", toBase: 1000 },
  { id: "ml", label: "ml", kind: "volume", toBase: 1 },
  { id: "l", label: "litre", kind: "volume", toBase: 1000 },
  { id: "piece", label: "piece", kind: "count", toBase: 1 },
  { id: "dozen", label: "dozen", kind: "count", toBase: 12 },
];

const baseNames: Record<UnitKind, string> = { weight: "g", volume: "ml", count: "piece" };

export function getUnit(id: string): QuantityUnit {
  return quantityUnits.find((u) => u.id === id) ?? quantityUnits[0];
}

export interface Quantity {
  amount: number;
  unit: string;
}

/** Cost of `want` when `per` costs `price`. Throws when the units can't be compared. */
export function priceFor(price: number, per: Quantity, want: Quantity): number {
  const perUnit = getUnit(per.unit);
  const wantUnit = getUnit(want.unit);
  if (perUnit.kind !== wantUnit.kind) {
    throw new Error(`You can't turn ${wantUnit.label} into ${perUnit.label}. Pick matching units.`);
  }
  if (per.amount <= 0) throw new Error("The quantity must be more than zero.");
  return (price * want.amount * wantUnit.toBase) / (per.amount * perUnit.toBase);
}

export interface SolverField {
  key: string;
  label: string;
  type: "number" | "unit";
  /** Shown inside the input, for example "km" or "%". */
  suffix?: string;
  /** Put this field on the same line as the one before it. */
  joinPrevious?: boolean;
}

export type SolverValues = Record<string, string>;

export interface Solution {
  label: string;
  answer: string;
  note?: string;
  steps: string[];
  shortcut: string;
  table?: { label: string; value: string }[];
}

export type SolverGroup = "Shopping" | "Home and food" | "Travel" | "Study";

export interface Solver {
  slug: string;
  title: string;
  /** The everyday question this answers, in plain words. */
  question: string;
  icon: string;
  group: SolverGroup;
  /** The Learn article that explains the idea behind it. */
  concept: string;
  fields: SolverField[];
  examples: { label: string; values: SolverValues }[];
  solve: (values: SolverValues) => Solution;
}

function read(values: SolverValues, key: string, name: string): number {
  const text = values[key] ?? "";
  if (!text.trim()) throw new Error(`Enter ${name}.`);
  const value = parseNumber(text);
  if (value === null) throw new Error(`Check ${name}. It should be a number.`);
  if (value < 0) throw new Error(`${name[0].toUpperCase()}${name.slice(1)} can't be negative.`);
  return value;
}

function readPositive(values: SolverValues, key: string, name: string): number {
  const value = read(values, key, name);
  if (value === 0) throw new Error(`${name[0].toUpperCase()}${name.slice(1)} must be more than zero.`);
  return value;
}

function readPercent(values: SolverValues, key: string, name: string): number {
  const value = read(values, key, name);
  if (value > 100) throw new Error(`${name[0].toUpperCase()}${name.slice(1)} can't be more than 100%.`);
  return value;
}

function amountLabel(amount: number, unitId: string): string {
  const unit = getUnit(unitId);
  if (unit.id === "piece") return `${num(amount)} ${amount === 1 ? "piece" : "pieces"}`;
  if (unit.id === "l") return `${num(amount)} ${amount === 1 ? "litre" : "litres"}`;
  return `${num(amount)} ${unit.label}`;
}

function priceShortcut(price: number, perBase: number, wantBase: number, kind: UnitKind): string {
  const share = wantBase / perBase;
  const is = (target: number) => Math.abs(share - target) < 1e-9;
  if (is(1)) return "It's the same quantity, so the price doesn't change.";
  if (is(0.5)) return `This is half. ${money(price)} ÷ 2 = ${money(price / 2)}.`;
  if (is(0.25)) {
    return `This is a quarter, so halve twice: ${money(price)} → ${money(price / 2)} → ${money(price / 4)}.`;
  }
  if (is(0.75)) {
    return `Take half (${money(price / 2)}) and a quarter (${money(price / 4)}), then add them.`;
  }
  if (is(0.1)) return `This is one tenth. Move the decimal point one place left: ${money(price / 10)}.`;
  if (kind !== "count" && perBase === 1000) {
    const unit = baseNames[kind];
    const hundred = price / 10;
    if (wantBase < 100) {
      return `10 ${unit} costs ${money(price / 100)} (drop two zeros). You need ${num(wantBase / 10)} of those.`;
    }
    return `100 ${unit} costs ${money(hundred)} (one tenth of the price). You need ${num(wantBase / 100)} of those.`;
  }
  if (Number.isInteger(share)) return `This is ${num(share)} times as much, so multiply the price by ${num(share)}.`;
  return "Find the price of one first. After that, any quantity is a single multiplication.";
}

const unitField = (key: string): SolverField => ({ key, label: "Unit", type: "unit", joinPrevious: true });

export const solvers: Solver[] = [
  {
    slug: "price-by-weight",
    title: "Price for any quantity",
    question: "Vegetables are ₹500 a kilo. What does 250 g cost?",
    icon: "scale",
    group: "Shopping",
    concept: "ratios-and-scale",
    fields: [
      { key: "price", label: "Price", type: "number", suffix: "₹" },
      { key: "per", label: "For", type: "number" },
      unitField("perUnit"),
      { key: "want", label: "You want", type: "number" },
      unitField("wantUnit"),
    ],
    examples: [
      { label: "250 g of vegetables", values: { price: "500", per: "1", perUnit: "kg", want: "250", wantUnit: "g" } },
      { label: "20 g of spice", values: { price: "500", per: "1", perUnit: "kg", want: "20", wantUnit: "g" } },
      { label: "300 ml of milk", values: { price: "64", per: "1", perUnit: "l", want: "300", wantUnit: "ml" } },
      { label: "5 bananas", values: { price: "60", per: "1", perUnit: "dozen", want: "5", wantUnit: "piece" } },
    ],
    solve(values) {
      const price = read(values, "price", "the price");
      const per = readPositive(values, "per", "the quantity it is sold in");
      const want = read(values, "want", "the quantity you want");
      const { perUnit, wantUnit } = values;
      const cost = priceFor(price, { amount: per, unit: perUnit }, { amount: want, unit: wantUnit });
      const { kind } = getUnit(perUnit);
      const perBase = per * getUnit(perUnit).toBase;
      const wantBase = want * getUnit(wantUnit).toBase;
      const base = baseNames[kind];
      const bases = kind === "count" ? "pieces" : base;
      const sizes = kind === "count" ? [1, 2, 3, 6, 12] : [50, 100, 250, 500, 750, 1000];
      return {
        label: `${amountLabel(want, wantUnit)} costs`,
        answer: money(cost),
        steps: [
          `Use one unit for both: ${amountLabel(per, perUnit)} is ${num(perBase)} ${bases}, and you want ${num(wantBase)} ${bases}.`,
          `Find the price of 1 ${base}: ${money(price)} ÷ ${num(perBase)} = ${rate(price / perBase)}.`,
          `Multiply by what you want: ${rate(price / perBase)} × ${num(wantBase)} = ${money(cost)}.`,
        ],
        shortcut: priceShortcut(price, perBase, wantBase, kind),
        table: sizes.map((size) => ({
          label: size === 1000 ? (kind === "weight" ? "1 kg" : "1 litre") : amountLabel(size, kind === "count" ? "piece" : base),
          value: money((price * size) / perBase),
        })),
      };
    },
  },
  {
    slug: "quantity-for-money",
    title: "How much will I get?",
    question: "Paneer is ₹400 a kilo and I have ₹50. How much is that?",
    icon: "coins",
    group: "Shopping",
    concept: "speed-and-unit-rates",
    fields: [
      { key: "budget", label: "Money you have", type: "number", suffix: "₹" },
      { key: "price", label: "Price", type: "number", suffix: "₹" },
      { key: "per", label: "For", type: "number" },
      unitField("perUnit"),
    ],
    examples: [
      { label: "₹50 of paneer", values: { budget: "50", price: "400", per: "1", perUnit: "kg" } },
      { label: "₹30 of tomatoes", values: { budget: "30", price: "40", per: "1", perUnit: "kg" } },
      { label: "₹500 of petrol", values: { budget: "500", price: "105", per: "1", perUnit: "l" } },
    ],
    solve(values) {
      const budget = read(values, "budget", "the money you have");
      const price = readPositive(values, "price", "the price");
      const per = readPositive(values, "per", "the quantity it is sold in");
      const unit = getUnit(values.perUnit);
      const base = baseNames[unit.kind];
      const perBase = per * unit.toBase;
      const got = (budget * perBase) / price;
      const whole = unit.kind === "count" ? Math.floor(got + 1e-9) : got;
      const pretty =
        unit.kind === "count"
          ? amountLabel(whole, "piece")
          : got >= 1000
            ? amountLabel(got / 1000, unit.kind === "weight" ? "kg" : "l")
            : `${num(got, 1)} ${base}`;
      return {
        label: `${money(budget)} gets you`,
        answer: pretty,
        note:
          unit.kind === "count" && whole < got - 1e-9
            ? `You'll have ${money(budget - (whole * price) / perBase)} left over.`
            : undefined,
        steps: [
          `See how much ₹1 buys: ${num(perBase)} ${unit.kind === "count" ? "pieces" : base} ÷ ${money(price)} = ${num(perBase / price, 4)} ${base}.`,
          `Multiply by your money: ${num(perBase / price, 4)} × ${num(budget)} = ${num(got)} ${unit.kind === "count" ? "pieces" : base}.`,
        ],
        shortcut:
          budget <= price && budget > 0
            ? `Ask what share of the full price you have. ${money(budget)} out of ${money(price)} is ${num((budget / price) * 100, 1)}%, so you get ${num((budget / price) * 100, 1)}% of the quantity.`
            : `Count how many times ${money(price)} fits into ${money(budget)}: about ${num(budget / price, 1)} times.`,
      };
    },
  },
  {
    slug: "best-deal",
    title: "Which pack is cheaper?",
    question: "500 g for ₹120 or 750 g for ₹165. Which one saves money?",
    icon: "compare",
    group: "Shopping",
    concept: "speed-and-unit-rates",
    fields: [
      { key: "priceA", label: "Pack A price", type: "number", suffix: "₹" },
      { key: "sizeA", label: "Pack A size", type: "number" },
      unitField("unitA"),
      { key: "priceB", label: "Pack B price", type: "number", suffix: "₹" },
      { key: "sizeB", label: "Pack B size", type: "number" },
      unitField("unitB"),
    ],
    examples: [
      { label: "Two tea packs", values: { priceA: "120", sizeA: "500", unitA: "g", priceB: "165", sizeB: "750", unitB: "g" } },
      { label: "Cooking oil", values: { priceA: "150", sizeA: "1", unitA: "l", priceB: "720", sizeB: "5", unitB: "l" } },
      { label: "Eggs", values: { priceA: "45", sizeA: "6", unitA: "piece", priceB: "84", sizeB: "1", unitB: "dozen" } },
    ],
    solve(values) {
      const priceA = readPositive(values, "priceA", "the price of pack A");
      const sizeA = readPositive(values, "sizeA", "the size of pack A");
      const priceB = readPositive(values, "priceB", "the price of pack B");
      const sizeB = readPositive(values, "sizeB", "the size of pack B");
      const a = getUnit(values.unitA);
      const b = getUnit(values.unitB);
      if (a.kind !== b.kind) throw new Error("Both packs need the same kind of unit, like g and kg.");
      const lot = a.kind === "count" ? 1 : 100;
      const lotName = a.kind === "count" ? "piece" : `100 ${baseNames[a.kind]}`;
      const rateA = (priceA * lot) / (sizeA * a.toBase);
      const rateB = (priceB * lot) / (sizeB * b.toBase);
      const same = Math.abs(rateA - rateB) < 1e-9 * Math.max(rateA, rateB);
      const cheaper = rateA < rateB ? "A" : "B";
      const saving = (1 - Math.min(rateA, rateB) / Math.max(rateA, rateB)) * 100;
      const biggerSize = sizeA * a.toBase > sizeB * b.toBase ? "A" : "B";
      return {
        label: "Better value",
        answer: same ? "Both are the same" : `Pack ${cheaper}`,
        note: same ? undefined : `You pay ${num(saving, 1)}% less for the same amount.`,
        steps: [
          `Compare the same amount of each. Here that's ${lotName}.`,
          `Pack A: ${money(priceA)} for ${amountLabel(sizeA, a.id)} is ${rate(rateA)} per ${lotName}.`,
          `Pack B: ${money(priceB)} for ${amountLabel(sizeB, b.id)} is ${rate(rateB)} per ${lotName}.`,
          same ? "The two rates match, so buy the size you'll finish." : `The lower rate wins, so pack ${cheaper} is the better buy.`,
        ],
        shortcut:
          same || cheaper === biggerSize
            ? "Never compare the two price tags directly. Compare what the same amount costs."
            : "The bigger pack costs more per unit here. Bigger isn't always cheaper.",
      };
    },
  },
  {
    slug: "discount",
    title: "What will I really pay?",
    question: "40% off, plus an extra 20% off. Is that 60% off?",
    icon: "tag",
    group: "Shopping",
    concept: "percentages-everyday-life",
    fields: [
      { key: "price", label: "Marked price", type: "number", suffix: "₹" },
      { key: "first", label: "Discount", type: "number", suffix: "%" },
      { key: "second", label: "Extra discount", type: "number", suffix: "%" },
    ],
    examples: [
      { label: "40% + 20% sale", values: { price: "2000", first: "40", second: "20" } },
      { label: "Flat 15% off", values: { price: "899", first: "15", second: "0" } },
    ],
    solve(values) {
      const price = readPositive(values, "price", "the marked price");
      const first = readPercent(values, "first", "the discount");
      const second = values.second?.trim() ? readPercent(values, "second", "the extra discount") : 0;
      const afterFirst = price * (1 - first / 100);
      const final = afterFirst * (1 - second / 100);
      const real = (1 - final / price) * 100;
      const steps = [
        `${num(first)}% off means you pay ${num(100 - first)}%: ${money(price)} × ${num((100 - first) / 100, 4)} = ${money(afterFirst)}.`,
      ];
      if (second > 0) {
        steps.push(
          `The extra ${num(second)}% comes off ${money(afterFirst)}, not ${money(price)}: ${money(afterFirst)} × ${num((100 - second) / 100, 4)} = ${money(final)}.`
        );
        steps.push(`Total saving: ${money(price - final)}, which is ${num(real)}% of the marked price.`);
      } else {
        steps.push(`You save ${money(price)} − ${money(final)} = ${money(price - final)}.`);
      }
      return {
        label: "You pay",
        answer: money(final),
        note:
          second > 0 && first > 0
            ? `The real discount is ${num(real)}%, not ${num(first + second)}%.`
            : `You save ${money(price - final)}.`,
        steps,
        shortcut: `10% of ${money(price)} is ${money(price / 10)}. Build any discount from that: 5% is half of it, 20% is double.`,
      };
    },
  },
  {
    slug: "split-bill",
    title: "Split the bill",
    question: "Dinner was ₹1,840 plus 5% tax for 4 friends. What does each one pay?",
    icon: "people",
    group: "Home and food",
    concept: "percentages-everyday-life",
    fields: [
      { key: "bill", label: "Bill amount", type: "number", suffix: "₹" },
      { key: "extra", label: "Tax or tip", type: "number", suffix: "%" },
      { key: "people", label: "People", type: "number" },
    ],
    examples: [
      { label: "Dinner for 4", values: { bill: "1840", extra: "5", people: "4" } },
      { label: "Shared gift for 7", values: { bill: "3500", extra: "0", people: "7" } },
    ],
    solve(values) {
      const bill = read(values, "bill", "the bill amount");
      const extra = values.extra?.trim() ? read(values, "extra", "the tax or tip") : 0;
      const people = readPositive(values, "people", "the number of people");
      if (!Number.isInteger(people)) throw new Error("The number of people must be a whole number.");
      const added = (bill * extra) / 100;
      const total = bill + added;
      const each = total / people;
      const rounded = Math.ceil(Number(each.toPrecision(12)) / 10) * 10;
      return {
        label: "Each person pays",
        answer: money(each),
        note: `The full bill is ${money(total)}.`,
        steps: [
          extra > 0
            ? `Work out the extra: ${num(extra)}% of ${money(bill)} is ${money(added)}, so the total is ${money(total)}.`
            : `There's nothing to add, so the total stays ${money(total)}.`,
          `Share it equally: ${money(total)} ÷ ${num(people)} = ${money(each)}.`,
        ],
        shortcut:
          rounded - each < 0.005
            ? "This one divides cleanly, so nobody needs change."
            : `Round up to ${money(rounded)} each and you'll have ${money(rounded * people - total)} spare for a tip.`,
      };
    },
  },
  {
    slug: "scale-recipe",
    title: "Scale a recipe",
    question: "The recipe uses 300 g of rice for 4 people. We are 7.",
    icon: "pot",
    group: "Home and food",
    concept: "ratios-and-scale",
    fields: [
      { key: "amount", label: "Recipe says", type: "number" },
      unitField("unit"),
      { key: "serves", label: "It serves", type: "number" },
      { key: "need", label: "You're cooking for", type: "number" },
    ],
    examples: [
      { label: "Rice for 7", values: { amount: "300", unit: "g", serves: "4", need: "7" } },
      { label: "Milk for 2", values: { amount: "1", unit: "l", serves: "8", need: "2" } },
    ],
    solve(values) {
      const amount = read(values, "amount", "the recipe amount");
      const serves = readPositive(values, "serves", "how many it serves");
      const need = readPositive(values, "need", "how many you're cooking for");
      const unit = getUnit(values.unit);
      const base = baseNames[unit.kind];
      const baseAmount = amount * unit.toBase;
      const result = (baseAmount * need) / serves;
      const factor = need / serves;
      const show = (value: number) =>
        unit.kind !== "count" && value >= 1000
          ? amountLabel(value / 1000, unit.kind === "weight" ? "kg" : "l")
          : unit.kind === "count"
            ? amountLabel(value, "piece")
            : `${num(value, 1)} ${base}`;
      return {
        label: `For ${num(need)} ${need === 1 ? "person" : "people"} use`,
        answer: show(result),
        steps: [
          `Find one person's share: ${show(baseAmount)} ÷ ${num(serves)} = ${show(baseAmount / serves)}.`,
          `Multiply by the people eating: ${show(baseAmount / serves)} × ${num(need)} = ${show(result)}.`,
        ],
        shortcut: `Multiply every ingredient by the same number: ${num(need)} ÷ ${num(serves)} = ${num(factor)}.`,
        table: [2, 4, 6, 8, 10].map((people) => ({
          label: `${people} people`,
          value: show((baseAmount * people) / serves),
        })),
      };
    },
  },
  {
    slug: "electricity-cost",
    title: "What does it cost to run?",
    question: "A 1,500 W heater for 2 hours a day. What does that add to the bill?",
    icon: "bolt",
    group: "Home and food",
    concept: "speed-and-unit-rates",
    fields: [
      { key: "watts", label: "Power", type: "number", suffix: "W" },
      { key: "hours", label: "Hours a day", type: "number", suffix: "h" },
      { key: "days", label: "Days", type: "number" },
      { key: "price", label: "Price per unit", type: "number", suffix: "₹" },
    ],
    examples: [
      { label: "Heater", values: { watts: "1500", hours: "2", days: "30", price: "8" } },
      { label: "Ceiling fan", values: { watts: "75", hours: "10", days: "30", price: "8" } },
      { label: "LED bulb", values: { watts: "9", hours: "6", days: "30", price: "8" } },
    ],
    solve(values) {
      const watts = read(values, "watts", "the power");
      const hours = read(values, "hours", "the hours a day");
      if (hours > 24) throw new Error("A day only has 24 hours.");
      const days = read(values, "days", "the number of days");
      const price = read(values, "price", "the price per unit");
      const perDay = (watts * hours) / 1000;
      const units = perDay * days;
      return {
        label: `Cost for ${num(days)} ${days === 1 ? "day" : "days"}`,
        answer: money(units * price),
        note: `That's ${num(units)} units of electricity.`,
        steps: [
          "One unit means 1,000 watts running for 1 hour.",
          `Units a day: ${num(watts)} × ${num(hours)} ÷ 1,000 = ${num(perDay, 3)}.`,
          `Units in ${num(days)} days: ${num(perDay, 3)} × ${num(days)} = ${num(units)}.`,
          `Cost: ${num(units)} × ${money(price)} = ${money(units * price)}.`,
        ],
        shortcut: `Using it one hour less each day would save ${money((watts / 1000) * Math.min(hours, 1) * days * price)}.`,
      };
    },
  },
  {
    slug: "travel-time",
    title: "When will I reach?",
    question: "It's 45 km away and traffic moves at 30 km/h. How long will it take?",
    icon: "clock",
    group: "Travel",
    concept: "speed-and-unit-rates",
    fields: [
      { key: "distance", label: "Distance", type: "number", suffix: "km" },
      { key: "speed", label: "Average speed", type: "number", suffix: "km/h" },
    ],
    examples: [
      { label: "City drive", values: { distance: "45", speed: "30" } },
      { label: "Highway trip", values: { distance: "280", speed: "70" } },
      { label: "Walk to the shop", values: { distance: "1.5", speed: "5" } },
    ],
    solve(values) {
      const distance = read(values, "distance", "the distance");
      const speed = readPositive(values, "speed", "the speed");
      const minutes = (distance / speed) * 60;
      return {
        label: "Travel time",
        answer: duration(minutes),
        steps: [
          `Time is distance ÷ speed: ${num(distance)} ÷ ${num(speed)} = ${num(distance / speed, 3)} hours.`,
          `Turn hours into minutes: ${num(distance / speed, 3)} × 60 = ${num(minutes, 1)} minutes.`,
        ],
        shortcut: `At ${num(speed)} km/h, every kilometre takes ${num(60 / speed)} minutes. Multiply that by the distance.`,
      };
    },
  },
  {
    slug: "fuel-cost",
    title: "Fuel cost for a trip",
    question: "120 km, 40 km per litre, petrol at ₹105. What's my share?",
    icon: "fuel",
    group: "Travel",
    concept: "speed-and-unit-rates",
    fields: [
      { key: "distance", label: "Distance", type: "number", suffix: "km" },
      { key: "mileage", label: "Mileage", type: "number", suffix: "km/L" },
      { key: "price", label: "Fuel price per litre", type: "number", suffix: "₹" },
      { key: "people", label: "People sharing", type: "number" },
    ],
    examples: [
      { label: "Bike ride", values: { distance: "120", mileage: "40", price: "105", people: "2" } },
      { label: "Car trip", values: { distance: "300", mileage: "15", price: "105", people: "4" } },
    ],
    solve(values) {
      const distance = read(values, "distance", "the distance");
      const mileage = readPositive(values, "mileage", "the mileage");
      const price = read(values, "price", "the fuel price");
      const people = values.people?.trim() ? readPositive(values, "people", "the number of people") : 1;
      const litres = distance / mileage;
      const cost = litres * price;
      const steps = [
        `Fuel needed: ${num(distance)} ÷ ${num(mileage)} = ${num(litres)} litres.`,
        `Cost: ${num(litres)} × ${money(price)} = ${money(cost)}.`,
      ];
      if (people > 1) steps.push(`Shared by ${num(people)}: ${money(cost)} ÷ ${num(people)} = ${money(cost / people)} each.`);
      return {
        label: people > 1 ? "Each person pays" : "Fuel cost",
        answer: money(cost / people),
        note: people > 1 ? `The whole trip costs ${money(cost)}.` : undefined,
        steps,
        shortcut: `Each kilometre costs ${money(price / mileage)} in fuel. Remember that number and you can price any trip.`,
      };
    },
  },
  {
    slug: "attendance",
    title: "How many classes can I miss?",
    question: "I attended 42 of 60 classes and need 75%. What now?",
    icon: "calendar",
    group: "Study",
    concept: "linear-equations",
    fields: [
      { key: "attended", label: "Attended", type: "number" },
      { key: "held", label: "Classes held", type: "number" },
      { key: "target", label: "Needed", type: "number", suffix: "%" },
    ],
    examples: [
      { label: "Falling short", values: { attended: "42", held: "60", target: "75" } },
      { label: "Safe for now", values: { attended: "54", held: "60", target: "75" } },
    ],
    solve(values) {
      const attended = read(values, "attended", "the classes you attended");
      const held = readPositive(values, "held", "the classes held");
      const target = readPercent(values, "target", "the percentage you need");
      if (!Number.isInteger(attended) || !Number.isInteger(held)) throw new Error("Classes must be whole numbers.");
      if (attended > held) throw new Error("You can't attend more classes than were held.");
      const now = (attended / held) * 100;
      const first = `You're at ${num(attended)} ÷ ${num(held)} = ${num(now, 1)}%.`;
      const classes = (count: number) => `${num(count)} ${count === 1 ? "class" : "classes"}`;

      if (100 * attended >= target * held) {
        if (target === 0) {
          return { label: "You can miss", answer: "Any number", steps: [first], shortcut: "With no minimum, every class is optional." };
        }
        const canMiss = Math.floor((100 * attended - target * held) / target + 1e-9);
        return {
          label: "You can miss",
          answer: classes(canMiss),
          note: `Your attendance is ${num(now, 1)}% today.`,
          steps: [
            first,
            `Missing classes raises only the total. ${num(attended)} classes are ${num(target)}% of ${num((attended * 100) / target)}.`,
            `So the total can grow from ${num(held)} to ${num(held + canMiss)}: ${classes(canMiss)} to spare.`,
          ],
          shortcut: "Each class you miss makes the total grow while your count stays still. Keep a small buffer.",
        };
      }
      if (target === 100) throw new Error("Once a class is missed, 100% isn't possible any more.");
      const needed = Math.ceil((target * held - 100 * attended) / (100 - target) - 1e-9);
      return {
        label: "Attend the next",
        answer: classes(needed),
        note: `Your attendance is ${num(now, 1)}% today.`,
        steps: [
          first,
          `Let x be the classes you attend in a row. Then (${num(attended)} + x) ÷ (${num(held)} + x) must reach ${num(target)}%.`,
          `Solve it: x = (${num(target)}% × ${num(held)} − ${num(attended)}) ÷ ${num((100 - target) / 100)} = ${num((target * held - 100 * attended) / (100 - target))}.`,
          `Check: ${num(attended + needed)} ÷ ${num(held + needed)} = ${num(((attended + needed) / (held + needed)) * 100, 1)}%.`,
        ],
        shortcut:
          target === 75
            ? "For a 75% target, every class you miss needs 3 attended classes to balance it."
            : "The higher the target, the more attended classes it takes to balance each missed one.",
      };
    },
  },
];

export const solverGroups: SolverGroup[] = ["Shopping", "Home and food", "Travel", "Study"];

export function getSolver(slug: string): Solver | undefined {
  return solvers.find((s) => s.slug === slug);
}
