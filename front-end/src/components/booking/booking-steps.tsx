import { Fragment } from "react";

const defaultSteps = ["Trip", "Seats", "Passengers", "Payment", "Ticket"];

export default function BookingSteps({
  current,
  steps = defaultSteps,
}: {
  current: 1 | 2 | 3 | 4 | 5;
  steps?: readonly string[];
}) {
  return (
    <div className="mb-6 overflow-x-auto">
      <ol className="flex min-w-[640px] items-center rounded-xl border border-[#dfe8e0] bg-white px-6 py-4">
        {steps.map((label, i) => {
          const n = i + 1;
          const state = n < current ? "done" : n === current ? "current" : "todo";
          return (
            <Fragment key={label}>
              <li className="flex shrink-0 items-center gap-2.5">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    state === "todo" ? "bg-[#eef2ef] text-[#87968c]" : "bg-[#2f7d46] text-white"
                  }`}
                >
                  {state === "done" ? "✓" : n}
                </span>
                <span
                  className={`text-sm font-bold ${
                    state === "todo" ? "text-[#7a8a80]" : "text-[#2f7d46]"
                  }`}
                >
                  {label}
                </span>
              </li>
              {n < steps.length && (
                <li aria-hidden="true" className="flex flex-1 justify-center px-3">
                  <svg
                    className="h-4 w-4 text-[#9aa99f]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
