import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { DailySet } from "@/components/today/DailySet";

export const metadata: Metadata = {
  title: "Today's questions",
  description: "Three real-life math questions a day, each explained in plain steps. About two minutes.",
};

export default function TodayPage() {
  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-semibold text-cloud-100 sm:text-4xl">Today&apos;s questions</h1>
      <p className="mt-3 mb-8 leading-relaxed text-steel-400">
        Three real-life problems, about two minutes. Your streak is saved on this device.
      </p>
      <DailySet />
    </Container>
  );
}
