import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SmoothScroll } from "@/components/Motion";
import SupportChat from "@/components/SupportChat";
import { CurrencyDisplay } from "@/components/Currency";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "BooyahGo — Hotels & Things to Do Across the USA",
    template: "%s | BooyahGo",
  },
  description: "Book hotels, tours and experiences in one place, plan trips with AI, pay securely and manage everything in My Trips. Making every journey smooth.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-US" className={`${jakarta.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <SmoothScroll />
        <SupportChat />
        <CurrencyDisplay />
      </body>
    </html>
  );
}
