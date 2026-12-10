import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SwiftRide | Travel Cambodia",
  description: "Find a comfortable bus ride to destinations across Cambodia.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="bg-[#f6f9f5] font-[Arial,Helvetica,sans-serif] text-[15px] text-[#172d21] antialiased">{children}</body>
    </html>
  );
}
