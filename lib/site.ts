export const site = {
  name: "Math Concepts",
  shortName: "Math Concepts",
  tagline: "Everyday math, made clear.",
  description:
    "Work out real-life math, like the price of 250 g or which pack is cheaper, and see the steps behind every answer. Free, private and ad-free.",
  url: "https://math-concepts-web.vercel.app",
  email: "siddharthgauri.apps@outlook.com",
  developer: "Siddharth Gauri",
  portfolio: "https://sidd-jain-portfolio.vercel.app/",
  moreApps: "https://play.google.com/store/apps/developer?id=Siddharth+Gauri",
};

export const socialLinks = [
  { label: "X", icon: "twitter", href: "https://x.com/infosiddjain" },
  { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/infosiddjain/" },
  { label: "Facebook", icon: "facebook", href: "https://www.facebook.com/infosiddjain" },
  { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/infosiddjain/" },
  { label: "GitHub", icon: "github", href: "https://github.com/infosiddjain" },
] as const;

export const mainNav = [
  { label: "Today", href: "/today" },
  { label: "Solve", href: "/solve" },
  { label: "Learn", href: "/learn" },
  { label: "Practice", href: "/practice" },
  { label: "Calculators", href: "/calculators" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerNav = {
  product: [
    { label: "Today's questions", href: "/today" },
    { label: "Solve real life", href: "/solve" },
    { label: "Lessons", href: "/learn" },
    { label: "Practice", href: "/practice" },
    { label: "Calculators", href: "/calculators" },
  ],
  company: [
    { label: "About", href: "/about" },
    { label: "Contact us", href: "/contact" },
    { label: "Privacy policy", href: "/privacy-policy" },
  ],
};
