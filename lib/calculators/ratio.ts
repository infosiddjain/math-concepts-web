import { gcd } from "./fraction";

function decimalPlaces(value: number): number {
  const [digits, exponent = "0"] = value.toString().split("e");
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(exponent));
}

export function simplifyRatio(a: number, b: number): { a: number; b: number } {
  if (a === 0 && b === 0) return { a: 0, b: 0 };
  // Work in whole numbers so 0.5 : 1.25 becomes 2 : 5.
  const decimals = Math.min(9, Math.max(decimalPlaces(a), decimalPlaces(b)));
  a = Math.round(a * 10 ** decimals);
  b = Math.round(b * 10 ** decimals);
  const divisor = gcd(a, b);
  return { a: a / divisor, b: b / divisor };
}

// Solves a : b = c : d for the missing value. Pass `null` for the unknown term.
export function solveProportion(
  a: number | null,
  b: number | null,
  c: number | null,
  d: number | null
): number {
  const unknowns = [a, b, c, d].filter((v) => v === null).length;
  if (unknowns !== 1) {
    throw new Error("Exactly one value must be left blank to solve for it");
  }

  // Cross-multiplying gives a × d = b × c, so the unknown is the product of the
  // opposite pair divided by its own partner.
  const divide = (product: number, partner: number) => {
    if (partner === 0) throw new Error("There is no answer when the matching value is zero");
    return product / partner;
  };

  if (a === null) return divide(b! * c!, d!);
  if (b === null) return divide(a * d!, c!);
  if (c === null) return divide(a * d!, b);
  return divide(b * c, a);
}
