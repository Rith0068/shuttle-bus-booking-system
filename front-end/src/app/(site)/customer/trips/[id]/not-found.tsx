import Link from "next/link";

export default function TripNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-2xl font-extrabold text-green-950">This trip is no longer available</h1>
      <p className="mt-2 text-gray-500">The link may be wrong or the date has passed. Please search again.</p>
      <Link href="/customer/trips" className="mt-6 inline-block rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800">
        Find buses
      </Link>
    </div>
  );
}
