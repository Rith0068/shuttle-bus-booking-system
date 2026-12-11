"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { locations } from "@/lib/trips";
import { CalendarIcon, ChevronIcon, PinIcon, SearchIcon, SwapIcon } from "./icons";

function Field({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <label className="relative flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
      <span className="text-green-700">{icon}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs font-semibold text-gray-500">{label}</span>
        {children}
      </span>
    </label>
  );
}

function CitySelect({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  return (
    <span className="relative block">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none bg-transparent pr-6 font-bold text-green-950 outline-none"
      >
        {locations.map((l) => (
          <option key={l.code} value={l.code}>
            {l.name}
          </option>
        ))}
      </select>
      <ChevronIcon
        size={16}
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-green-950"
      />
    </span>
  );
}

type Props = { from: string; to: string; date: string; minDate: string };

export default function TripSearchForm({ from, to, date, minDate }: Props) {
  const router = useRouter();
  const [fromCode, setFromCode] = useState(from);
  const [toCode, setToCode] = useState(to);
  const [dateValue, setDateValue] = useState(date);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function swap() {
    setFromCode(toCode);
    setToCode(fromCode);
    setError("");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (fromCode === toCode) {
      setError("Please choose two different cities.");
      return;
    }
    if (!dateValue) {
      setError("Please choose a departure date.");
      return;
    }
    setError("");
    const query = new URLSearchParams({ from: fromCode, to: toCode, date: dateValue });
    startTransition(() => router.push(`/customer/trips?${query.toString()}`));
  }

  return (
    <section className="bg-green-50 px-3 py-5 sm:px-6 sm:py-7">
      <form
        onSubmit={onSubmit}
        className="mx-auto grid max-w-6xl gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm sm:p-4 md:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_auto] lg:items-center"
      >
        <Field icon={<PinIcon />} label="Leaving from">
          <CitySelect value={fromCode} onChange={setFromCode} />
        </Field>

        <button
          type="button"
          onClick={swap}
          aria-label="Swap cities"
          className="flex h-10 w-10 items-center justify-center justify-self-center rounded-full bg-green-100 text-green-700 hover:bg-green-200 md:hidden lg:flex"
        >
          <SwapIcon className="rotate-90 lg:rotate-0" />
        </button>

        <Field icon={<PinIcon />} label="Going to">
          <CitySelect value={toCode} onChange={setToCode} />
        </Field>

        <Field icon={<CalendarIcon />} label="Departure date">
          <input
            type="date"
            value={dateValue}
            min={minDate}
            onChange={(e) => setDateValue(e.target.value)}
            className="w-full bg-transparent font-bold text-green-950 outline-none"
          />
        </Field>

        <button
          type="submit"
          disabled={isPending}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-4 font-semibold text-white hover:bg-green-800 disabled:opacity-70 md:col-span-2 lg:col-span-1 lg:py-5"
        >
          <SearchIcon /> {isPending ? "Searching…" : "Find buses"}
        </button>

        {error && (
          <p role="alert" className="text-sm font-semibold text-red-600 md:col-span-2 lg:col-span-5">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
