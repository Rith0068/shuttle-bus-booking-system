
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  CalendarDays,
  ArrowLeftRight,
  Search,
  CheckCircle2,
  Ticket,
  Armchair,
  Headphones,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  Clock3,
  BusFront,
  Star,
} from "lucide-react";

const faqs = [
  {
    question: "How do I book a bus ticket?",
    answer:
      "Search a route, choose a trip and select your seats. Enter passenger information, choose a demo payment method and confirm.",
  },
  {
    question: "Can I choose my seat?",
    answer:
      "Yes. The visual seat map shows available and reserved seats for your chosen trip.",
  },
  {
    question: "Where is my ticket?",
    answer:
      "Open My bookings to view your booking reference and QR ticket. You can print or save the ticket as a PDF.",
  },
  {
    question: "Can I cancel my booking?",
    answer:
      "Yes, eligible future bookings can be cancelled from My bookings. This releases your seats in the demo.",
  },
];

export type CityItem = {
  name: string; 
  code: string
};
export type DestinationItem = {
  name: string;
  description: string;
  code: string;
  image: string;
};
export type RouteItem = {
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  duration: string;
  price: string;
};

type HomeContentProps = {
  initialCities: CityItem[];
  initialDestinations: DestinationItem[];
  initialRoutes: RouteItem[];
  initialDate: string;
}; 

export default function HomeContent({
  initialCities: cities,
  initialDestinations: destinations,
  initialRoutes: routes,
  initialDate,
}: HomeContentProps) {
  const router = useRouter();
  const [from, setFrom] = useState(cities[0]?.code ?? "pp");
  const [to, setTo] = useState(cities[1]?.code ?? "sr");
  const [date, setDate] = useState(initialDate);
  const [today, setToday] = useState(initialDate);

  useEffect(() => {
    if (initialDate) return;

    const now = new Date();
    const localToday = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(localToday);
    setDate(localToday);
  }, [initialDate]);

  const [error, setError] = useState("");

  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  function swapLocations() {
    setFrom(to);
    setTo(from);
  }

  function searchTrips(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (from === to) {
      setError("Choose two different cities.");
      return;
    }

    if (!date) {
      setError("Please select your departure date.");
      return;
    }

    setError("");
    router.push(`/customer/trips?date=${date}&from=${from}&to=${to}`);
  }

  function openRoute(fromCode: string, toCode: string) {
    router.push(`/customer/trips?date=${date || today}&from=${fromCode}&to=${toCode}`);
  }

  return (
    <main className="overflow-hidden bg-[#F7FAF6] text-[#233D2D]">
      {/* HERO */}
      <section className="relative bg-gradient-to-r from-[#164B31] via-[#1C5938] to-[#2B7549]">
        <div className="pointer-events-none absolute right-[12%] top-[25%] hidden h-[190px] w-[190px] rounded-full bg-[#8EBF78]/25 lg:block" />
        <div className="pointer-events-none absolute bottom-0 right-[5%] hidden h-[145px] w-[42%] rounded-tl-[100px] bg-[#8FC58A]/20 lg:block" />

        <div className="relative mx-auto grid min-h-[540px] max-w-[1200px] items-center gap-8 px-5 pb-24 pt-16 lg:grid-cols-2 lg:pb-20 lg:pt-10">
          {/* HERO TEXT */}
          <div className="relative z-10 max-w-[570px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
              <MapPin size={13} className="text-[#C9E9A3]" />
              <span className="text-[10px] font-bold tracking-[1.5px] text-white">
                YOUR JOURNEY, YOUR WAY
              </span>
            </div>

            <h1 className="text-[43px] font-extrabold leading-[1.12] tracking-[-1.5px] text-white sm:text-5xl lg:text-[52px]">
              Discover Cambodia.
              <span className="block text-[#BCE58D]">Ride with</span>
              <span className="block text-[#BCE58D]">confidence.</span>
            </h1>

            <p className="mt-5 max-w-[480px] text-[14px] leading-[1.8] text-white/85">
              Comfortable buses, easy booking and beautiful destinations.
              Your next adventure is just a few clicks away.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
              {["Instant e-ticket", "Choose your seat", "Easy cancellation"].map((feature) => (
                <span
                  key={feature}
                  className="flex items-center gap-1.5 text-[11px] font-medium text-white/90"
                >
                  <CheckCircle2 size={14} className="text-[#C1E68F]" />
                  {feature}
                </span>
              ))}
            </div>
          </div>

          {/* BUS IMAGE */}
          <div className="relative flex min-h-[300px] items-center justify-center lg:min-h-[390px]">
            <div className="absolute right-[12%] top-[12%] h-[190px] w-[190px] rounded-full bg-[#8DBD78]/25" />
            <div className="absolute bottom-[7%] right-0 h-[145px] w-full rounded-tl-[110px] bg-[#8EC28B]/20" />

            <img
              src="https://shuttle-bus-booking-system.onrender.com/images/coach.png"
              alt="SwiftRide travel coach"
              className="relative z-10 w-full max-w-[590px] object-contain drop-shadow-xl"
            />

            <div className="absolute bottom-[12%] right-[1%] z-20 flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-lg">
              <div className="rounded-lg bg-[#E8F3E8] p-2.5 text-[#347D4B]">
                <BusFront size={22} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#24432F]">Ready for the road</p>
                <p className="mt-1 text-[9px] text-gray-500">Explore more, worry less</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING SEARCH BAR */}
      <section
        id="bus-search"
        className="relative z-20 mx-auto -mt-[45px] max-w-[1200px] px-5 scroll-mt-24"
      >
        <form
          onSubmit={searchTrips}
          className="rounded-2xl border border-[#E5EAE4] bg-white p-3 shadow-[0_12px_35px_rgba(32,67,43,0.12)]"
        >
          <div className="grid items-center gap-3 md:grid-cols-[1fr_36px_1fr_1fr_132px]">
            {/* FROM */}
            <div className="flex h-[64px] items-center gap-3 rounded-xl border border-[#E1E8E1] px-3">
              <MapPin size={19} className="shrink-0 text-[#398052]" />
              <div className="min-w-0 flex-1">
                <label className="mb-1 block text-[10px] font-medium text-gray-500">
                  Leaving from
                </label>
                <div className="relative">
                  <select
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full appearance-none bg-transparent pr-5 text-[13px] font-bold text-[#263B2D] outline-none"
                  >
                    {cities.map((city) => (
                      <option key={city.code} value={city.code}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* SWAP */}
            <button
              type="button"
              onClick={swapLocations}
              aria-label="Swap locations"
              className="mx-auto flex h-[35px] w-[35px] items-center justify-center rounded-full bg-[#EAF3E9] text-[#38804D] transition hover:bg-[#DCEBDD]"
            >
              <ArrowLeftRight size={18} />
            </button>

            {/* TO */}
            <div className="flex h-[64px] items-center gap-3 rounded-xl border border-[#E1E8E1] px-3">
              <MapPin size={19} className="shrink-0 text-[#398052]" />
              <div className="min-w-0 flex-1">
                <label className="mb-1 block text-[10px] font-medium text-gray-500">
                  Going to
                </label>
                <div className="relative">
                  <select
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full appearance-none bg-transparent pr-5 text-[13px] font-bold text-[#263B2D] outline-none"
                  >
                    {cities.map((city) => (
                      <option key={city.code} value={city.code}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* DATE */}
            <div className="flex h-[64px] items-center gap-3 rounded-xl border border-[#E1E8E1] px-3">
              <CalendarDays size={19} className="shrink-0 text-[#398052]" />
              <div className="min-w-0 flex-1">
                <label className="mb-1 block text-[10px] font-medium text-gray-500">
                  Departure date
                </label>
                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-w-0 bg-transparent text-[12px] font-bold text-[#263B2D] outline-none"
                />
              </div>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              className="flex h-[63px] items-center justify-center gap-2 rounded-xl bg-[#34804D] px-3 text-[12px] font-bold text-white transition hover:bg-[#28673D]"
            >
              <Search size={18} />
              Find buses
            </button>
          </div>

          {error && <p className="px-2 pt-3 text-xs text-red-600">{error}</p>}
        </form>
      </section>

      {/* BENEFITS */}
      <section className="mx-auto grid max-w-[1200px] grid-cols-2 gap-5 px-5 pb-8 pt-8 sm:grid-cols-4">
        {[
          { icon: ShieldCheck, text: "Secure booking demo" },
          { icon: Armchair, text: "Select your own seat" },
          { icon: Ticket, text: "Instant digital ticket" },
          { icon: Headphones, text: "Customer support" },
        ].map((item) => (
          <div
            key={item.text}
            className="flex items-center justify-center gap-2 text-[11px] font-semibold text-[#6A796E] sm:text-xs"
          >
            <item.icon size={17} className="shrink-0 text-[#378052]" />
            {item.text}
          </div>
        ))}
      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="mx-auto max-w-[1200px] px-5 pb-14 pt-5">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-extrabold tracking-[1.4px] text-[#47865A]">
              WHERE NEXT?
            </p>
            <h2 className="mt-2 text-[25px] font-extrabold tracking-tight text-[#263D2F]">
              Popular destinations
            </h2>
            <p className="mt-1 text-[11px] text-[#819087]">
              Discover some of Cambodia's most loved destinations.
            </p>
          </div>

          <a
            href="/customer/trips"
            className="mb-1 hidden items-center gap-1.5 text-[11px] font-bold text-[#438451] sm:flex"
          >
            Explore trips <ArrowRight size={14} />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {destinations.map((destination) => (
            <button
              key={destination.name}
              type="button"
              onClick={() => openRoute("pp", destination.code)}
              className="group overflow-hidden rounded-xl border border-[#E7ECE6] bg-white text-left shadow-[0_5px_15px_rgba(40,70,45,0.05)] transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="h-[130px] overflow-hidden bg-[#D6E7DA]">
                <img src={destination.image} alt={destination.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" decoding="async"/>
              </div>

              <div className="p-3">
                <h3 className="text-[13px] font-extrabold text-[#263D2F]">
                  {destination.name}
                </h3>
                <p className="mt-1 text-[10px] text-[#829087]">
                  {destination.description}
                </p>
                <span className="mt-3 flex items-center gap-1 text-[10px] font-bold text-[#438451]">
                  Explore <ArrowRight size={12} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* POPULAR ROUTES */}
      <section className="bg-[#EAF3E9] py-12">
        <div className="mx-auto max-w-[1200px] px-5">
          <div className="mb-6">
            <p className="text-[10px] font-extrabold tracking-[1.4px] text-[#47865A]">
              FIND YOUR RIDE
            </p>
            <h2 className="mt-2 text-[25px] font-extrabold tracking-tight text-[#263D2F]">
              Popular routes
            </h2>
            <p className="mt-1 text-[11px] text-[#819087]">
              Compare journeys and choose what works for you.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {routes.map((route) => (
              <button
                type="button"
                key={`${route.from}-${route.to}`}
                onClick={() => openRoute(route.fromCode, route.toCode)}
                className="flex min-h-[74px] items-center justify-between gap-3 rounded-xl border border-[#E7EDE6] bg-white px-4 py-3 text-left transition hover:border-[#A5C9A7] hover:shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF4EA] text-[#47895B]">
                    <BusFront size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-extrabold text-[#354639]">
                      {route.from} <ArrowRight className="mx-1 inline" size={12} /> {route.to}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[9px] text-[#87948A]">
                      <Clock3 size={11} />
                      {route.duration}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-[9px] text-gray-400">From</p>
                  <p className="text-[14px] font-extrabold text-[#438451]">
                    {route.price}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* THREE EASY STEPS */}
      <section className="bg-[#F7FAF6] px-5 py-14">
        <div className="mx-auto max-w-[1000px]">
          <div className="mb-10 text-center">
            <p className="text-[10px] font-extrabold tracking-[1.4px] text-[#47865A]">
              SIMPLE AS 1, 2, 3
            </p>
            <h2 className="mt-2 text-[25px] font-extrabold text-[#263D2F]">
              Your trip in three easy steps
            </h2>
            <p className="mt-1 text-[11px] text-[#819087]">
              Get ready to travel in minutes.
            </p>
          </div>

          <div className="grid gap-9 sm:grid-cols-3">
            {[
              { number: "1", icon: Search, title: "Search your trip", description: "Choose your departure, destination and travel date." },
              { number: "2", icon: Armchair, title: "Choose your seat", description: "Pick the seats you want and add passenger details." },
              { number: "3", icon: Ticket, title: "Book and travel", description: "Confirm your booking and get your digital ticket." },
            ].map((step) => (
              <div key={step.number} className="text-center">
                <div className="relative mx-auto mb-4 flex h-[65px] w-[65px] items-center justify-center rounded-xl bg-[#E7F2E6] text-[#438451]">
                  <step.icon size={27} />
                  <span className="absolute -right-1 -top-1 flex h-[19px] w-[19px] items-center justify-center rounded-full bg-[#438451] text-[9px] font-bold text-white">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-[13px] font-extrabold text-[#304436]">
                  {step.title}
                </h3>

                <p className="mx-auto mt-2 max-w-[220px] text-[10px] leading-5 text-[#859189]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-9 text-center">
            <button
              type="button"
              onClick={() =>
                document.getElementById("bus-search")?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                })
              }
              className="inline-flex items-center gap-2 rounded-lg bg-[#34804D] px-6 py-3 text-[11px] font-bold text-white transition hover:bg-[#28673D]"
            >
              Start booking <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#F7FAF6] px-5 py-12">
        <div className="mx-auto grid max-w-[1100px] gap-8 md:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-[10px] font-extrabold tracking-[1.4px] text-[#47865A]">
              NEED HELP?
            </p>
            <h2 className="mt-2 text-[25px] font-extrabold text-[#263D2F]">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-[11px] leading-6 text-[#819087]">
              Everything you need to know about your journey.
            </p>
          </div>

          <div className="space-y-2">
            {faqs.map((faq, index) => (
              <div
                key={faq.question}
                className="overflow-hidden rounded-lg border border-[#E8ECE7] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
                >
                  <span className="text-[11px] font-extrabold text-[#354639]">
                    {faq.question}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`shrink-0 text-[#438451] transition ${
                      activeFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {activeFaq === index && (
                  <p className="border-t border-[#EEF1EC] px-4 py-3 text-[10px] leading-6 text-[#7C897F]">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#F7FAF6] px-5 pb-10 pt-5">
        <div className="mx-auto flex max-w-[1100px] flex-col justify-between gap-6 rounded-2xl bg-[#174F32] px-7 py-8 sm:flex-row sm:items-center sm:px-10">
          <div>
            <Star size={17} className="mb-2 text-[#BCE58D]" />
            <h2 className="text-[23px] font-extrabold text-white">
              Ready for your next adventure?
            </h2>
            <p className="mt-1 text-[11px] text-white/70">
              Find a ride that takes you where you want to go.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById("bus-search")?.scrollIntoView({
                behavior: "smooth",
                block: "center",
              })
            }
            className="flex shrink-0 items-center justify-center gap-3 rounded-lg bg-white px-6 py-3 text-[11px] font-bold text-[#285B3A] transition hover:bg-[#EAF3E9]"
          >
            Search trips <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </main>
  );
}
