"use client";

import { motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const floatingChips = [
  { icon: "tag", label: "40% + 20% off is 52%", top: "8%", left: "4%", delay: 0.2 },
  { icon: "function", label: "sin 30° = 0.5", top: "62%", left: "0%", delay: 0.5 },
  { icon: "scale", label: "250 g at ₹500/kg is ₹125", top: "80%", left: "58%", delay: 0.8 },
  { icon: "swap", label: "12 km → 7.46 mi", top: "4%", left: "62%", delay: 0.35 },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-grid">
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(212,175,55,0.3), transparent)",
        }}
      />

      <Container className="relative py-24 sm:py-32">
        <div className="relative mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-crimson-500/30 bg-ink-800/60 px-4 py-1.5 text-xs font-medium tracking-wide text-crimson-300"
          >
            <Icon name="sparkle" className="h-3.5 w-3.5" />
            Free, private and ad-free
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="font-semibold text-4xl leading-[1.1] text-balance text-cloud-100 sm:text-6xl"
          >
            Everyday math,
            <br />
            <span className="text-crimson-400">made clear.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-steel-400 sm:text-lg"
          >
            Vegetables are ₹500 a kilo. What does 250 g cost? Get the answer, see the
            steps, and learn to do the next one in your head.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <Button href="/solve">
              Solve a real problem
              <Icon name="arrowRight" className="h-4 w-4" />
            </Button>
            <Button href="/today" variant="secondary">
              Try today&apos;s questions
            </Button>
          </motion.div>
        </div>

        <div className="relative mx-auto mt-20 hidden h-40 max-w-4xl md:block">
          {floatingChips.map((chip) => (
            <motion.div
              key={chip.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: chip.delay, ease: [0.16, 1, 0.3, 1] }}
              style={{ top: chip.top, left: chip.left }}
              className="absolute flex items-center gap-2 rounded-2xl card-surface px-4 py-3 text-sm text-cloud-200"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-700 text-crimson-400">
                <Icon name={chip.icon} className="h-4 w-4" />
              </span>
              <span className="tabular-nums text-xs text-cloud-200 sm:text-sm">
                {chip.label}
              </span>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
