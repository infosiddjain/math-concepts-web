import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

export function SolverCard({
  solver,
}: {
  solver: { slug: string; title: string; question: string; icon: string };
}) {
  return (
    <Link
      href={`/solve/${solver.slug}`}
      className="flex h-full gap-4 rounded-2xl card-surface p-5 transition-colors duration-200 hover:border-crimson-500"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-700 text-crimson-400">
        <Icon name={solver.icon} className="h-5 w-5" />
      </span>
      <span>
        <span className="block font-semibold text-cloud-100">{solver.title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-steel-400">{solver.question}</span>
      </span>
    </Link>
  );
}
