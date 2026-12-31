export interface CalculatorMeta {
  slug: string;
  title: string;
  description: string;
  icon: string;
  category: string;
}

export const calculators: CalculatorMeta[] = [
  {
    slug: "basic",
    title: "Basic Calculator",
    description: "Add, subtract, multiply and divide, with brackets and a live answer as you type.",
    icon: "calculator",
    category: "Everyday",
  },
  {
    slug: "scientific",
    title: "Scientific Calculator",
    description: "Trigonometry, logs, powers, roots and factorials.",
    icon: "function",
    category: "Advanced",
  },
  {
    slug: "percentage",
    title: "Percentage Calculator",
    description: "Find a percentage, a share or the change between two values.",
    icon: "percent",
    category: "Everyday",
  },
  {
    slug: "unit-converter",
    title: "Unit Converter",
    description: "Length, weight, volume, area, speed, time, temperature and storage.",
    icon: "swap",
    category: "Everyday",
  },
  {
    slug: "fraction",
    title: "Fraction Calculator",
    description: "Work with fractions and see the simplest form and mixed number.",
    icon: "divide",
    category: "Foundations",
  },
  {
    slug: "ratio-proportion",
    title: "Ratio & Proportion",
    description: "Simplify a ratio, or find the missing value in a proportion.",
    icon: "ratio",
    category: "Foundations",
  },
];

export function getCalculator(slug: string): CalculatorMeta | undefined {
  return calculators.find((c) => c.slug === slug);
}
