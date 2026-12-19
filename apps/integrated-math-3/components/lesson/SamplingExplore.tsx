"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { shuffleArray } from "@/lib/study/utils";

const cards = Array.from({ length: 20 }, (_, index) => index + 1);
const stars = new Set([1, 2, 3, 4, 5, 6, 7, 9, 10, 13]);

function starShare(group: number[]) {
  const count = group.filter((number) => stars.has(number)).length;
  return `${count} of ${group.length} (${(100 * count) / group.length}%)`;
}

export function SamplingExplore() {
  const [sample, setSample] = useState<number[]>([]);

  function draw() {
    setSample(
      shuffleArray(cards)
        .slice(0, 4)
        .sort((a, b) => a - b),
    );
  }

  return (
    <section
      className="space-y-4 rounded-lg border bg-card p-4"
      aria-label="Compare sampling methods"
    >
      <h3 className="font-display text-lg font-semibold">
        What percentage of the cards show stars?
      </h3>
      <div className="grid gap-5 md:grid-cols-[minmax(12rem,16rem)_1fr]">
        <ol aria-label="Population of 20 cards" className="grid grid-cols-4 gap-1.5">
          {cards.map((number) => {
            const selected = sample.includes(number);
            const star = stars.has(number);
            return (
              <li
                key={number}
                className={`flex flex-col items-center justify-center rounded border-2 py-1 text-xs tabular-nums ${selected ? "border-foreground bg-amber-100 font-bold" : "border-slate-200"}`}
              >
                <span aria-hidden="true" className="text-xl">
                  {star ? "★" : "○"}
                </span>
                <span className="sr-only">{star ? "Star" : "Circle"} on card </span>
                {number}
                {selected && <span className="sr-only"> Selected</span>}
              </li>
            );
          })}
        </ol>
        <div className="space-y-3">
          <div>
            <h4 className="font-semibold">Population · All cards</h4>
            <p>{starShare(cards)}</p>
          </div>
          <div>
            <h4 className="font-semibold">Convenience sample · Top row</h4>
            <p>{starShare(cards.slice(0, 4))}</p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">Simple random sample</h4>
            <p>
              Each group of four cards has the same chance of selection. Each draw starts with all
              20 cards.
            </p>
            <Button type="button" onClick={draw}>
              Draw 4 cards
            </Button>
            <div role="status" aria-atomic="true">
              {sample.length > 0 && (
                <>
                  <p>Cards {sample.join(", ")}</p>
                  <p className="font-semibold">Stars · {starShare(sample)}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      <p>
        Draw several samples. Compare each percentage with the population percentage. Why does the
        top row give a biased estimate?
      </p>
      {sample.length > 0 && (
        <p>
          The top row excludes every circle. This method always overestimates the percentage of
          stars. A random sample can differ by chance.
        </p>
      )}
    </section>
  );
}
