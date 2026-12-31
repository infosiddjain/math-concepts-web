/* eslint-disable no-bitwise -- the random number generator is built on them */
import { duration, money, num } from "./format";

// Three short real-life questions a day. They are worked out from the date alone, so
// everyone gets the same set, no server is needed, and the app never runs out.

export interface DailyQuestion {
  topic: string;
  icon: string;
  question: string;
  options: string[];
  /** Index into `options` of the correct choice. */
  answer: number;
  steps: string[];
  /** The takeaway worth remembering. */
  tip: string;
  /** Slug of the everyday solver for trying your own numbers. */
  solver?: string;
}

export const DAILY_COUNT = 3;

type Random = () => number;

/** mulberry32: tiny, fast, and gives the same sequence on every device. */
function seeded(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(random: Random, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)];
}

function shuffle<T>(random: Random, items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Four different options in random order: the answer plus the likeliest mistakes. */
function choices(
  random: Random,
  correct: number,
  mistakes: number[],
  show: (value: number) => string
): { options: string[]; answer: number } {
  const right = show(correct);
  const options = [right];
  const fallbacks = [1.2, 0.8, 1.5, 0.5, 2, 1.1, 0.9, 3].map((f) => correct * f);
  for (const value of [...mistakes, ...fallbacks]) {
    if (options.length === 4) break;
    const text = show(value);
    if (value > 0 && !options.includes(text)) options.push(text);
  }
  const mixed = shuffle(random, options);
  return { options: mixed, answer: mixed.indexOf(right) };
}

type Template = (random: Random) => DailyQuestion;

const templates: Template[] = [
  (r) => {
    const item = pick(r, ["Okra", "Capsicum", "Mushrooms", "Paneer", "Cashews", "Grapes"]);
    const price = pick(r, [80, 120, 160, 200, 240, 320, 400, 600]);
    const grams = pick(r, [150, 250, 350, 750]);
    const cost = (price * grams) / 1000;
    return {
      topic: "At the market",
      icon: "scale",
      question: `${item} costs ${money(price)} a kilo. What will ${grams} g cost?`,
      ...choices(r, cost, [price / 2, (price * (grams + 100)) / 1000, (price * (grams - 50)) / 1000], money),
      steps: [`100 g costs ${money(price / 10)}.`, `${grams} g is ${num(grams / 100)} of those: ${money(cost)}.`],
      tip: "A kilo is ten lots of 100 g, so 100 g always costs one tenth.",
      solver: "price-by-weight",
    };
  },
  (r) => {
    const price = pick(r, [80, 160, 200, 400, 500, 800]);
    const grams = pick(r, [125, 250, 300, 600]);
    const cash = (price * grams) / 1000;
    return {
      topic: "Money in hand",
      icon: "coins",
      question: `Sweets are ${money(price)} a kilo. How much do you get for ${money(cash)}?`,
      ...choices(r, grams, [grams * 2, grams / 2, grams + 100], (v) => `${num(v)} g`),
      steps: [`${money(cash)} is ${num((cash / price) * 100, 1)}% of ${money(price)}.`, `So you get the same share of 1,000 g: ${num(grams)} g.`],
      tip: "The share of the price you pay is the share of the kilo you get.",
      solver: "quantity-for-money",
    };
  },
  (r) => {
    const small = pick(r, [200, 250, 400, 500]);
    const factor = pick(r, [2, 3]);
    const priceSmall = pick(r, [40, 60, 90, 110]);
    const change = pick(r, [-12, 0, 12]);
    const priceBig = priceSmall * factor + change;
    return {
      topic: "Two packs, one choice",
      icon: "compare",
      question: `Pack A is ${small} g for ${money(priceSmall)}. Pack B is ${small * factor} g for ${money(priceBig)}. Which is better value?`,
      options: ["Pack A", "Pack B", "Both are the same", "There's no way to tell"],
      answer: change > 0 ? 0 : change < 0 ? 1 : 2,
      steps: [
        `Pack B holds ${factor} times as much as pack A.`,
        `${factor} of pack A would cost ${money(priceSmall * factor)}. Pack B costs ${money(priceBig)}.`,
      ],
      tip: "Scale both packs to the same size, then compare the prices.",
      solver: "best-deal",
    };
  },
  (r) => {
    const price = pick(r, [1000, 1500, 2000, 2500, 3000]);
    const [first, second] = pick(r, [[50, 20], [40, 10], [30, 20], [50, 10], [20, 10]] as const);
    const final = (price * (100 - first) * (100 - second)) / 10000;
    return {
      topic: "Sale season",
      icon: "tag",
      question: `A ${money(price)} jacket is ${first}% off, with an extra ${second}% off at the counter. What do you pay?`,
      ...choices(r, final, [(price * (100 - first - second)) / 100, (price * (100 - first)) / 100, (price * (first + second)) / 100], money),
      steps: [
        `After ${first}% off: ${money((price * (100 - first)) / 100)}.`,
        `The extra ${second}% comes off that smaller price, which leaves ${money(final)}.`,
      ],
      tip: "Discounts one after another don't add up. The second one works on a smaller price.",
      solver: "discount",
    };
  },
  (r) => {
    const p = pick(r, [10, 20, 30, 40, 50]);
    const lost = (p * p) / 100;
    const right = `${lost}% lower`;
    const options = shuffle(r, ["Back to the same price", right, `${lost}% higher`, `${p}% lower`]);
    return {
      topic: "Percent trap",
      icon: "percent",
      question: `A price falls by ${p}%, then rises by ${p}%. Compared with the start, where is it now?`,
      options,
      answer: options.indexOf(right),
      steps: [
        `Start at ₹100. After the fall it's ${money(100 - p)}.`,
        `${p}% of ${money(100 - p)} is only ${money(((100 - p) * p) / 100)}, so it climbs back to ${money(100 - lost)}.`,
      ],
      tip: "Always ask: percent of what? The same percent of a smaller number is smaller.",
      solver: "discount",
    };
  },
  (r) => {
    const [distance, speed] = pick(r, [[15, 30], [20, 40], [45, 30], [50, 40], [35, 30], [90, 60], [25, 60], [70, 40]] as const);
    const minutes = (distance / speed) * 60;
    return {
      topic: "On the road",
      icon: "clock",
      question: `The station is ${distance} km away and you average ${speed} km/h. How long will it take?`,
      ...choices(r, minutes, [(speed / distance) * 60, distance, minutes + 15, minutes - 10], duration),
      steps: [`At ${speed} km/h, each kilometre takes ${num(60 / speed)} minutes.`, `${distance} × ${num(60 / speed)} = ${num(minutes)} minutes.`],
      tip: "At 60 km/h you cover a kilometre a minute. At 30 km/h it takes two.",
      solver: "travel-time",
    };
  },
  (r) => {
    const mileage = pick(r, [15, 20, 40, 50]);
    const litres = pick(r, [2, 3, 4, 6]);
    const price = pick(r, [100, 105, 110]);
    const cost = litres * price;
    return {
      topic: "Filling the tank",
      icon: "fuel",
      question: `Your ride gives ${mileage} km per litre and fuel is ${money(price)} a litre. What does a ${mileage * litres} km trip cost?`,
      ...choices(r, cost, [cost + price, cost - price, mileage * litres], money),
      steps: [`${mileage * litres} km ÷ ${mileage} = ${litres} litres.`, `${litres} × ${money(price)} = ${money(cost)}.`],
      tip: "Work out the litres first. The money is one easy multiplication after that.",
      solver: "fuel-cost",
    };
  },
  (r) => {
    const people = pick(r, [3, 4, 5, 6, 8]);
    const share = pick(r, [200, 240, 300, 400]);
    const bill = people * share;
    const each = share * 1.05;
    return {
      topic: "Eating out",
      icon: "people",
      question: `The bill is ${money(bill)} plus 5% tax, split between ${people} friends. What does each person pay?`,
      ...choices(r, each, [share, share * 1.1, share + 5, share * 1.5], money),
      steps: [`Split first: ${money(bill)} ÷ ${people} = ${money(share)}.`, `Add 5% to that: ${money(share)} + ${money(share * 0.05)} = ${money(each)}.`],
      tip: "Split first, then add the tax. The numbers stay small and the answer is the same.",
      solver: "split-bill",
    };
  },
  (r) => {
    const perPerson = pick(r, [60, 75, 80, 90]);
    const serves = pick(r, [2, 4]);
    const need = pick(r, [5, 6, 7, 9]);
    const result = perPerson * need;
    return {
      topic: "In the kitchen",
      icon: "pot",
      question: `A recipe uses ${perPerson * serves} g of rice for ${serves} people. How much do you need for ${need}?`,
      ...choices(r, result, [perPerson * serves + need * 10, perPerson * (need - 1), perPerson * (need + 1)], (v) => `${num(v)} g`),
      steps: [`One person needs ${perPerson * serves} ÷ ${serves} = ${perPerson} g.`, `${need} people need ${perPerson} × ${need} = ${num(result)} g.`],
      tip: "Go down to one person, then up to the number you need.",
      solver: "scale-recipe",
    };
  },
  (r) => {
    const [name, watts, hours] = pick(r, [
      ["heater", 1500, 2],
      ["heater", 2000, 1],
      ["fan", 75, 8],
      ["fridge", 100, 24],
      ["air conditioner", 1500, 6],
      ["iron", 1000, 1],
    ] as const);
    const units = (watts * hours * 30) / 1000;
    return {
      topic: "Electricity bill",
      icon: "bolt",
      question: `A ${num(watts)} W ${name} runs ${hours} ${hours === 1 ? "hour" : "hours"} a day. How many units does it use in 30 days?`,
      ...choices(r, units, [units * 10, units / 2, (watts * hours) / 1000, units * 1.5], (v) => `${num(v)} units`),
      steps: [`Each day: ${num(watts)} × ${hours} ÷ 1,000 = ${num((watts * hours) / 1000)} units.`, `Over 30 days: ${num(units)} units.`],
      tip: "One unit is 1,000 watts running for an hour.",
      solver: "electricity-cost",
    };
  },
  (r) => {
    const [out, back, average] = pick(r, [[30, 60, 40], [40, 60, 48], [20, 30, 24], [60, 90, 72], [30, 20, 24], [60, 40, 48]] as const);
    return {
      topic: "Average trap",
      icon: "speed",
      question: `You drive to town at ${out} km/h and come back the same way at ${back} km/h. What's your average speed?`,
      ...choices(r, average, [(out + back) / 2, average - 5, average + 10], (v) => `${num(v)} km/h`),
      steps: [
        "The slow half takes longer, so it counts for more.",
        `Average = 2 × ${out} × ${back} ÷ (${out} + ${back}) = ${average} km/h.`,
      ],
      tip: "For the same distance both ways, the average speed is always below the middle.",
      solver: "travel-time",
    };
  },
  (r) => {
    const total = pick(r, [20, 25, 40, 50, 80]);
    const percent = pick(r, [60, 65, 70, 80, 85, 90].filter((p) => Number.isInteger((p * total) / 100)));
    const marks = (percent * total) / 100;
    return {
      topic: "Report card",
      icon: "book",
      question: `You scored ${marks} out of ${total}. What percentage is that?`,
      ...choices(r, percent, [marks, percent - 5, percent + 5], (v) => `${num(v)}%`),
      steps: [`1 mark is 100 ÷ ${total} = ${num(100 / total)}%.`, `${marks} × ${num(100 / total)} = ${percent}%.`],
      tip: "Find what one mark is worth. Then every score is one multiplication.",
    };
  },
  (r) => {
    const [a, b] = pick(r, [[18, 50], [16, 25], [32, 25], [28, 50], [12, 75], [44, 25], [36, 50], [8, 75]] as const);
    const result = (a * b) / 100;
    return {
      topic: "Flip trick",
      icon: "swap",
      question: `Without a calculator: what is ${a}% of ${b}?`,
      ...choices(r, result, [result * 2, result + 2, result / 2], (v) => num(v)),
      steps: [`${a}% of ${b} equals ${b}% of ${a}.`, `${b}% of ${a} is ${num(result)}.`],
      tip: "A% of B is always B% of A. Flip to whichever side is easier.",
    };
  },
  (r) => {
    const a = pick(r, [35, 45, 55, 65]);
    const b = pick(r, [20, 30, 40]);
    const total = 3 * a + 2 * b;
    return {
      topic: "Check your change",
      icon: "coins",
      question: `You buy 3 notebooks at ${money(a)} and 2 pens at ${money(b)}, and pay with a ₹500 note. How much comes back?`,
      ...choices(r, 500 - total, [500 - total + 10, 500 - total - 10, 500 - a - b, total], money),
      steps: [`3 × ${money(a)} + 2 × ${money(b)} = ${money(total)}.`, `₹500 − ${money(total)} = ${money(500 - total)}.`],
      tip: "Count up from the total to the note. It's easier than subtracting.",
    };
  },
  (r) => {
    const length = pick(r, [10, 12, 14, 16]);
    const width = pick(r, [8, 10, 12]);
    const tiles = (length * width) / 4;
    return {
      topic: "Around the house",
      icon: "ruler",
      question: `A room is ${length} ft by ${width} ft. How many 2 ft × 2 ft tiles cover the floor?`,
      ...choices(r, tiles, [(length * width) / 2, length + width, tiles + 10], (v) => `${num(v)} tiles`),
      steps: [`The floor is ${length} × ${width} = ${length * width} square feet.`, `One tile covers 4 square feet: ${length * width} ÷ 4 = ${tiles}.`],
      tip: "A 2 × 2 tile covers 4 square feet, not 2. Area grows in both directions.",
    };
  },
];

/** The local calendar date as YYYY-MM-DD. */
export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Days since 1970 for a YYYY-MM-DD key, unaffected by time zones and clock changes. */
export function dayNumber(key: string): number {
  const [year, month, day] = key.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function keyFromDayNumber(day: number): string {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

const DAYS_PER_ROUND = templates.length / DAILY_COUNT;

function roundOrder(round: number): Template[] {
  return shuffle(seeded(round * 7919), templates);
}

/** Each round of days uses every kind of question once before any kind comes back. */
export function getDailyQuestions(key: string): DailyQuestion[] {
  const day = dayNumber(key);
  const round = Math.floor(day / DAYS_PER_ROUND);
  const order = roundOrder(round);
  // A new round could open with what the last one closed on. Push those to its second day.
  const justSeen = roundOrder(round - 1).slice(-DAILY_COUNT);
  for (let i = 0, spare = DAILY_COUNT; i < DAILY_COUNT; i++) {
    if (!justSeen.includes(order[i])) continue;
    while (justSeen.includes(order[spare])) spare += 1;
    [order[i], order[spare]] = [order[spare], order[i]];
    spare += 1;
  }
  const start = (day - round * DAYS_PER_ROUND) * DAILY_COUNT;
  const random = seeded(day * 104_729);
  return order.slice(start, start + DAILY_COUNT).map((template) => template(random));
}

/** Score for each finished day, by date key. */
export type DailyScores = Record<string, number>;

/** Days in a row, ending today. A day that isn't over yet doesn't break it. */
export function streakLength(scores: DailyScores, today: string): number {
  let day = dayNumber(today);
  if (scores[today] === undefined) day -= 1;
  let length = 0;
  while (scores[keyFromDayNumber(day)] !== undefined) {
    length += 1;
    day -= 1;
  }
  return length;
}
