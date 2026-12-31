import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SolverForm } from "@/components/solve/SolverForm";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { getConcept } from "@/lib/content/concepts";
import { getSolver, solvers } from "@/lib/everyday";

export function generateStaticParams() {
  return solvers.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/solve/[slug]">): Promise<Metadata> {
  const solver = getSolver((await params).slug);
  return solver ? { title: solver.title, description: solver.question } : {};
}

export default async function SolverPage({ params }: PageProps<"/solve/[slug]">) {
  const { slug } = await params;
  const solver = getSolver(slug);
  if (!solver) notFound();
  const concept = getConcept(solver.concept);

  return (
    <Container className="py-12 sm:py-16">
      <Link
        href="/solve"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-steel-400 transition-colors hover:text-crimson-400"
      >
        <Icon name="caretRight" className="h-4 w-4 rotate-180" />
        All problems
      </Link>
      <h1 className="mt-2 text-3xl font-semibold text-cloud-100 sm:text-4xl">{solver.title}</h1>
      <p className="mt-3 mb-10 leading-relaxed text-steel-400">{solver.question}</p>
      <SolverForm slug={slug} />
      {concept ? (
        <Link
          href={`/learn/${concept.slug}`}
          className="mt-12 flex items-center gap-4 rounded-2xl card-surface p-5 transition-colors hover:border-crimson-500"
        >
          <Icon name="book" className="h-6 w-6 shrink-0 text-crimson-400" />
          <span className="flex-1">
            <span className="block font-semibold text-cloud-100">{concept.title}</span>
            <span className="mt-1 block text-sm text-steel-400">{concept.keyIdea}</span>
          </span>
          <Icon name="arrowRight" className="h-5 w-5 shrink-0 text-crimson-400" />
        </Link>
      ) : null}
    </Container>
  );
}
