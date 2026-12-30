const defaultSteps = ["Choose seats", "Passenger details", "Your ticket"];

export default function BookingSteps({ current, steps = defaultSteps }: { current: 1 | 2 | 3; steps?: readonly string[] }) {
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm font-semibold">
      {steps.map((label, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "current" : "todo";
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                state === "todo" ? "bg-gray-200 text-gray-500" : "bg-green-700 text-white"
              }`}
            >
              {state === "done" ? "✓" : n}
            </span>
            <span className={state === "todo" ? "text-gray-500" : "text-green-950"}>{label}</span>
            {n < steps.length && <span className="mx-1 hidden h-px w-8 bg-gray-300 sm:block" />}
          </li>
        );
      })}
    </ol>
  );
}
