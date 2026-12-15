import Image from "next/image";
import Link from "next/link";
import type { SVGProps } from "react";

function EyeIcon({ className }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function ArrowIcon({ className }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function ShieldIcon({ className }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen w-full items-start justify-center bg-gray-50 px-3 py-6 sm:px-6 sm:py-10 md:items-center lg:px-8 lg:py-12">
      <div className="grid w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg sm:max-w-xl md:max-w-3xl md:grid-cols-2 md:rounded-3xl lg:max-w-5xl lg:grid-cols-[1.1fr_1fr]">
        {/* left side */}
        <div className="flex flex-col gap-2 p-5 sm:p-8 lg:p-11">
          <p className="text-xs font-bold tracking-widest text-green-700 sm:text-sm">
            JOIN SWIFTRIDE
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl lg:text-5xl">
            Create your account
          </h2>
          <p className="mt-1 text-sm text-gray-500 sm:text-base">
            Sign up to book seats and manage your journeys.
          </p>

          <form className="mt-4 flex flex-col gap-4 sm:mt-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="fullName" className="text-sm font-semibold sm:text-base">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                placeholder="Full name"
                autoComplete="name"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 sm:py-3 sm:text-base"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="phone" className="text-sm font-semibold sm:text-base">
                Phone number
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="Phone number"
                autoComplete="tel"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 sm:py-3 sm:text-base"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-semibold sm:text-base">
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-green-600 sm:py-3 sm:text-base"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-semibold sm:text-base">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type="password"
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 pr-12 text-sm outline-none focus:border-green-600 sm:py-3 sm:text-base"
                />
                <EyeIcon className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
              </div>
            </div>

            <button
              type="button"
              className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-green-700 py-3 text-sm font-semibold text-white sm:mt-2 sm:py-3.5 sm:text-base"
            >
              Sign up <ArrowIcon />
            </button>
          </form>

          <p className="mt-3 text-center text-sm text-gray-500 sm:text-base">
            Already have an account?{" "}
            <Link className="font-bold text-green-700" href="/auth/login">
              Log in
            </Link>
          </p>

          <div className="mt-3 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-3 sm:items-center sm:gap-4 sm:p-4">
            <ShieldIcon className="mt-0.5 shrink-0 text-green-700 sm:mt-0" />
            <p className="text-xs text-gray-600 sm:text-sm">
              Demo sign up: use any valid details and a 6+ character password.
              No personal data is saved.
            </p>
          </div>
        </div>

        {/* right side */}
        <div className="flex flex-col bg-gradient-to-br from-green-900 to-green-700 p-5 text-white sm:p-8 lg:p-11">
          <Image
            src="/images/busIcon.png"
            alt="Bus icon"
            width={64}
            height={64}
            className="h-10 w-10 sm:h-12 sm:w-12 lg:h-16 lg:w-16"
          />
          <h2 className="mt-4 text-2xl font-bold leading-tight sm:mt-6 sm:text-3xl lg:mt-10 lg:text-4xl">
            Your next trip is a few clicks away.
          </h2>
          <p className="mt-3 max-w-sm text-sm text-green-50/90 sm:mt-4 sm:text-base lg:text-lg">
            Create your account to book seats, track your bookings and travel
            comfortably with SwiftRide.
          </p>
          <Image
            src="/images/buseWirhroard.png"
            alt="SwiftRide bus on the road"
            width={500}
            height={300}
            className="mt-auto h-auto w-full max-w-[16rem] self-center pt-6 sm:max-w-xs lg:max-w-sm lg:pt-8"
          />
        </div>
      </div>
    </div>
  );
}
