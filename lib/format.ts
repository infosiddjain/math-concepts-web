/** Groups digits the Indian way: 1234567 → 12,34,567. */
function group(digits: string): string {
  if (digits.length <= 3) return digits;
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${head},${digits.slice(-3)}`;
}

function format(value: number, maxDecimals: number, minDecimals = 0): string {
  // Nudge away binary noise first, so 1.005 rounds the way it does on paper.
  const clean = Number(value.toPrecision(12));
  if (Math.abs(clean) >= 1e15) return clean.toString();
  const [whole, fraction = ""] = Math.abs(clean).toFixed(maxDecimals).split(".");
  let decimals = fraction.replace(/0+$/, "");
  if (decimals) decimals = decimals.padEnd(minDecimals, "0");
  const isZero = Number(whole) === 0 && !decimals;
  return `${clean < 0 && !isZero ? "−" : ""}${group(whole)}${decimals ? `.${decimals}` : ""}`;
}

/** A plain number with at most two decimals. */
export function num(value: number, maxDecimals = 2): string {
  return format(value, maxDecimals);
}

/** An amount of money: ₹125 or ₹12.50. */
export function money(value: number): string {
  const text = format(Math.abs(value), 2, 2);
  return `${value < 0 && text !== "0" ? "−" : ""}₹${text}`;
}

/** A small per-unit price, which needs more decimals than an amount you would pay. */
export function rate(value: number): string {
  return `₹${format(value, 4, 2)}`;
}

/** Minutes as "2 h 15 min". */
export function duration(minutes: number): string {
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Reads what someone typed. Accepts "1,200" and "₹50"; returns null for anything unclear. */
export function parseNumber(text: string): number | null {
  const clean = text.replace(/[,\s₹]/g, "").replace(/−/g, "-");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
  const value = Number(clean);
  return Number.isFinite(value) ? value : null;
}
