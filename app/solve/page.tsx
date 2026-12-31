import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { SolverCard } from "@/components/solve/SolverCard";
import { solverGroups, solvers } from "@/lib/everyday";

export const metadata: Metadata = {
  title: "Solve real life",
  description:
    "What does 250 g cost? Which pack is cheaper? How long will it take? Get the answer, the steps, and a way to do it in your head.",
};

export default function SolvePage() {
  return (
    <>
      <PageHero
        title="Solve real life"
        description="Put in your own numbers. You get the answer, the steps, and a way to do it in your head next time."
      />
      <Container className="space-y-12 py-14">
        {solverGroups.map((group) => (
          <section key={group}>
            <h2 className="text-xl font-semibold text-cloud-100">{group}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {solvers
                .filter((solver) => solver.group === group)
                .map((solver) => (
                  <SolverCard key={solver.slug} solver={solver} />
                ))}
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
