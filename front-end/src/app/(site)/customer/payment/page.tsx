import { Suspense } from "react";
import PaymentForm from "@/components/booking/payment-form";
import { firstQueryValue } from "@/lib/utils";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function PaymentPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen animate-pulse bg-gray-50" aria-label="Loading payment" />
      }
    >
      <Payment {...props} />
    </Suspense>
  );
}

async function Payment({ searchParams }: PageProps) {
  const code = firstQueryValue((await searchParams).code);
  return <PaymentForm code={code} />;
}
