"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { DAILY_COUNT, getDailyQuestions, streakLength } from "@/lib/daily";
import { saveDailyScore, useDailyScores, useTodayKey } from "@/lib/daily-progress";

const letters = ["A", "B", "C", "D"];

export function DailySet() {
  const today = useTodayKey();
  // Keyed by date, so a new day starts a fresh set.
  if (!today) return <div className="h-96 rounded-2xl card-surface" aria-hidden="true" />;
  return <DaySet key={today} today={today} />;
}

function DaySet({ today }: { today: string }) {
  const scores = useDailyScores();
  const [replaying, setReplaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  // Without storage the saved score never appears, so remember the result here too.
  const [result, setResult] = useState<number | null>(null);

  const questions = getDailyQuestions(today);
  const finished = scores[today] ?? result;

  if (finished !== null && !replaying) {
    const streak = streakLength({ [today]: finished, ...scores }, today);
    return (
      <div>
        <div className="rounded-2xl bg-crimson-500 p-6 text-on-accent sm:p-8" role="status">
          <p className="text-3xl font-semibold">
            {finished} of {DAILY_COUNT}
          </p>
          <p className="mt-2">
            {streak === 1 ? "Day one of a new streak." : `${streak} days in a row.`} New questions
            tomorrow.
          </p>
        </div>
        <h2 className="mt-10 text-xl font-semibold text-cloud-100">How each one works</h2>
        <div className="mt-2 divide-y divide-ink-600">
          {questions.map((q) => (
            <div key={q.topic} className="py-6">
              <p className="font-medium text-cloud-100">{q.question}</p>
              <p className="mt-2 text-xl font-semibold text-crimson-400">{q.options[q.answer]}</p>
              {q.steps.map((step) => (
                <p key={step} className="mt-1 leading-relaxed text-steel-400">
                  {step}
                </p>
              ))}
              {q.solver ? (
                <Link
                  href={`/solve/${q.solver}`}
                  className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-crimson-400 underline-offset-4 hover:underline"
                >
                  Try your own numbers
                  <Icon name="arrowRight" className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setIndex(0);
            setSelected(null);
            setScore(0);
            setReplaying(true);
          }}
        >
          <Icon name="retry" className="h-4 w-4" />
          Play again
        </Button>
      </div>
    );
  }

  const question = questions[index];
  const answered = selected !== null;
  const correct = selected === question.answer;
  const isLast = index === questions.length - 1;

  function next() {
    if (!isLast) {
      setIndex(index + 1);
      setSelected(null);
      return;
    }
    saveDailyScore(today, score);
    setResult(score);
    setReplaying(false);
  }

  return (
    <div>
      <div className="flex gap-1.5" aria-hidden="true">
        {questions.map((q, i) => (
          <span
            key={q.topic}
            className={clsx(
              "h-1.5 flex-1 rounded-full transition-colors duration-300",
              i < index || (i === index && answered) ? "bg-crimson-500" : "bg-ink-600"
            )}
          />
        ))}
      </div>
      <p className="mt-6 text-sm text-steel-400">
        {index + 1} of {questions.length}, {question.topic.toLowerCase()}
      </p>
      <h2 className="mt-1 text-xl leading-snug font-medium text-cloud-100 sm:text-2xl">
        {question.question}
      </h2>

      <div className="mt-6 grid gap-3">
        {question.options.map((option, i) => {
          const isCorrect = answered && i === question.answer;
          const isWrongPick = answered && i === selected && !correct;
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              onClick={() => {
                setSelected(i);
                if (i === question.answer) setScore(score + 1);
              }}
              className={clsx(
                "flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                isCorrect
                  ? "border-crimson-500 bg-crimson-500 text-on-accent"
                  : isWrongPick
                    ? "border-2 border-cloud-100 text-cloud-100"
                    : "border-steel-400/75 text-cloud-100",
                !answered && "hover:border-crimson-500 hover:bg-ink-700"
              )}
            >
              <span
                className={clsx(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-crimson-400",
                  isCorrect ? "bg-ink-900" : "bg-ink-700"
                )}
              >
                {letters[i]}
              </span>
              <span className="flex-1">{option}</span>
              {isCorrect ? <Icon name="check" className="h-5 w-5" /> : null}
              {isWrongPick ? <Icon name="wrong" className="h-5 w-5" /> : null}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {answered ? (
          <div className="mt-6 rounded-2xl card-surface p-5 sm:p-6">
            <p className="text-lg font-semibold text-cloud-100">
              {correct ? "That's right" : `Not quite. It's ${question.options[question.answer]}`}
            </p>
            {question.steps.map((step) => (
              <p key={step} className="mt-2 leading-relaxed text-steel-400">
                {step}
              </p>
            ))}
            <p className="mt-4 flex gap-2.5 border-t border-ink-600 pt-4 font-medium text-cloud-100">
              <Icon name="bulb" className="mt-0.5 h-5 w-5 shrink-0 text-crimson-400" />
              {question.tip}
            </p>
          </div>
        ) : null}
      </div>
      {answered ? (
        <Button onClick={next} className="mt-5 w-full sm:w-auto">
          {isLast ? "See how you did" : "Next question"}
          <Icon name="arrowRight" className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}
