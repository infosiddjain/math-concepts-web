import { SolverCard } from "@/components/solve/SolverCard";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { solvers } from "@/lib/everyday";

export function SolveShowcase() {
  return (
    <section className="border-t border-ink-700 bg-ink-900 py-20">
      <Container>
        <SectionHeading
          title="What do you need to work out?"
          description="Pick a situation, type your numbers, and see how the answer is reached."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {solvers.slice(0, 6).map((solver) => (
            <SolverCard key={solver.slug} solver={solver} />
          ))}
        </div>
        <Button href="/solve" variant="secondary" className="mt-8">
          See all {solvers.length} problems
          <Icon name="arrowRight" className="h-4 w-4" />
        </Button>
      </Container>
    </section>
  );
}
