import Link from "next/link";
import { formatDuration, formatPrice, formatTime, locationName, type Trip } from "@/lib/trips";
import { ArrowIcon, BusIcon, LuggageIcon, SeatIcon, WifiIcon, WindIcon } from "./icons";

function SeatBadge({ seatsLeft }: { seatsLeft: number }) {
  const style =
    seatsLeft === 0
      ? "bg-red-50 text-red-600"
      : seatsLeft <= 5
        ? "bg-amber-50 text-amber-700"
        : "bg-green-50 text-green-700";
  const label = seatsLeft === 0 ? "Sold out" : seatsLeft <= 5 ? `Only ${seatsLeft} left` : `${seatsLeft} Seats Left`;
  return (
    <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${style}`}>
      <SeatIcon size={14} /> {label}
    </span>
  );
}

export default function TripCard({ trip }: { trip: Trip }) {
  const arriveMin = trip.departMin + trip.durationMin;
  const nextDay = arriveMin >= 1440;
  const soldOut = trip.seatsLeft === 0;

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700 sm:h-12 sm:w-12">
            <BusIcon />
          </div>
          <div>
            <h3 className="font-bold text-green-950">{trip.name}</h3>
            <p className="text-sm text-gray-500">{trip.type}</p>
          </div>
        </div>
        <SeatBadge seatsLeft={trip.seatsLeft} />
      </div>

      <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-center md:justify-between md:gap-8">
        <div className="flex flex-1 items-center gap-3 sm:gap-6">
          <div>
            <p className="text-xl font-bold text-green-950 sm:text-2xl">{formatTime(trip.departMin)}</p>
            <p className="mt-1 text-sm text-gray-500">{locationName(trip.from)}</p>
          </div>

          <div className="flex flex-1 flex-col items-center gap-1 text-xs text-gray-500">
            <span>{formatDuration(trip.durationMin)}</span>
            <div className="flex w-full items-center">
              <span className="h-2 w-2 rounded-full border-2 border-green-700 bg-white" />
              <span className="h-px flex-1 bg-gray-300" />
              <span className="h-2 w-2 rounded-full border-2 border-green-700 bg-white" />
            </div>
            <span>Direct trip</span>
          </div>

          <div className="text-right md:text-left">
            <p className="text-xl font-bold text-green-950 sm:text-2xl">
              {formatTime(arriveMin)}
              {nextDay && <sup className="ml-1 text-xs font-semibold text-gray-500">+1</sup>}
            </p>
            <p className="mt-1 text-sm text-gray-500">{locationName(trip.to)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-gray-200 pt-4 md:flex-col md:items-end md:border-l md:border-t-0 md:pl-8 md:pt-0">
          <div className="md:text-right">
            <p className="text-sm text-gray-500">Per person</p>
            <p className="text-2xl font-bold text-green-700 sm:text-3xl">{formatPrice(trip.price)}</p>
          </div>
          {soldOut ? (
            <span className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-gray-200 px-5 py-2.5 font-semibold text-gray-500">
              Sold out
            </span>
          ) : (
            <Link
              href={`/customer/trips/${trip.id}`}
              className="flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800"
            >
              View trip <ArrowIcon size={18} />
            </Link>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-gray-200 pt-4 text-sm text-gray-500">
        <span className="flex items-center gap-1.5">
          <WifiIcon size={16} /> Wi-Fi
        </span>
        <span className="flex items-center gap-1.5">
          <WindIcon size={16} /> A/C
        </span>
        <span className="flex items-center gap-1.5">
          <LuggageIcon size={16} /> Luggage
        </span>
      </div>
    </article>
  );
}
