"use client";

import { useMemo, useState } from "react";
import { Field, NumberField, ResultPanel, SelectField } from "@/components/calculators/fields";
import { Icon } from "@/components/ui/Icon";
import { getSolver, quantityUnits, type Solution } from "@/lib/everyday";

const unitOptions = quantityUnits.map((unit) => ({ value: unit.id, label: unit.label }));

export function SolverForm({ slug }: { slug: string }) {
  // The solver holds functions, which can't be passed from the server, so look it up here.
  const solver = getSolver(slug)!;
  const [values, setValues] = useState(solver.examples[0].values);

  const { solution, error } = useMemo<{ solution?: Solution; error?: string }>(() => {
    try {
      return { solution: solver.solve(values) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the numbers and try again." };
    }
  }, [solver, values]);

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <p className="text-sm text-steel-400">Try an example, or type your own numbers</p>
        <div className="mt-3 mb-7 flex flex-wrap gap-2">
          {solver.examples.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => setValues(example.values)}
              className="min-h-11 rounded-full border border-ink-600 px-4 text-sm font-medium text-cloud-100 transition-colors hover:border-crimson-500 hover:bg-ink-700"
            >
              {example.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-6 gap-4">
          {solver.fields.map((field, i) => {
            const set = (value: string) => setValues((v) => ({ ...v, [field.key]: value }));
            const sharesLine = field.joinPrevious || solver.fields[i + 1]?.joinPrevious;
            const width = field.type === "unit" ? "col-span-2" : sharesLine ? "col-span-4" : "col-span-6";
            return (
              <Field
                key={field.key}
                className={width}
                label={field.suffix ? `${field.label} (${field.suffix})` : field.label}
              >
                {field.type === "unit" ? (
                  <SelectField value={values[field.key]} onChange={set} options={unitOptions} />
                ) : (
                  <NumberField value={values[field.key]} onChange={set} />
                )}
              </Field>
            );
          })}
        </div>
      </div>

      <div>
        <div aria-live="polite">
          <ResultPanel
            label={solution?.label ?? "Almost there"}
            value={solution?.answer}
            helper={solution?.note}
            error={error}
          />
        </div>
        {solution ? (
          <>
            <h2 className="mt-8 text-xl font-semibold text-cloud-100">How to work it out</h2>
            <ol className="mt-4 space-y-3">
              {solution.steps.map((step, i) => (
                <li key={i} className="flex gap-3 leading-relaxed text-cloud-100">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-700 text-sm font-semibold text-crimson-400">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-6 flex gap-3 rounded-2xl card-surface p-5">
              <Icon name="bulb" className="h-6 w-6 shrink-0 text-crimson-400" />
              <div>
                <p className="font-semibold text-crimson-400">In your head</p>
                <p className="mt-1 leading-relaxed text-cloud-100">{solution.shortcut}</p>
              </div>
            </div>
            {solution.table ? (
              <table className="mt-8 w-full text-left">
                <caption className="mb-2 text-left text-xl font-semibold text-cloud-100">
                  Other amounts
                </caption>
                <tbody>
                  {solution.table.map((row) => (
                    <tr key={row.label} className="border-b border-ink-600">
                      <th scope="row" className="py-3 font-normal text-cloud-100">
                        {row.label}
                      </th>
                      <td className="py-3 text-right font-semibold text-cloud-100">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
