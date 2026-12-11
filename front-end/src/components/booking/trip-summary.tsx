import { formatDuration, formatPrice, formatTime, locationName, type Trip } from "@/lib/trips";
import { ArrowIcon, BusIcon } from "@/components/trips/icons";

export default function TripSummary({ trip }: { trip: Trip }) {
  const arriveMin = trip.departMin + trip.durationMin;
  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
          <BusIcon />
        </div>
        <div>
          <h3 className="font-bold text-green-950">{trip.name}</h3>
          <p className="text-sm text-gray-500">{trip.type}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-lg font-bold text-green-950">{formatTime(trip.departMin)}</p>
          <p className="text-sm text-gray-500">{locationName(trip.from)}</p>
        </div>
        <div className="flex flex-col items-center text-xs text-gray-500">
          <span>{formatDuration(trip.durationMin)}</span>
          <ArrowIcon size={18} className="text-green-700" />
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-green-950">
            {formatTime(arriveMin)}
            {arriveMin >= 1440 && <sup className="ml-1 text-xs text-gray-500">+1</sup>}
          </p>
          <p className="text-sm text-gray-500">{locationName(trip.to)}</p>
        </div>
      </div>

      <p className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4 text-sm text-gray-500">
        Price per person <span className="text-lg font-bold text-green-700">{formatPrice(trip.price)}</span>
      </p>
    </div>
  );
}
