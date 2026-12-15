import type { Metadata } from "next";
import SearchBox from "@/components/SearchBox";
import HotelsBrowser from "@/components/HotelsBrowser";
import { PageMotion } from "@/components/Motion";

export const metadata: Metadata = { title: "Resorts" };

export default function ResortsPage() {
  return (
    <>
      <section className="bg-ocean relative pb-20 pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h1 data-hero-title className="mb-5 text-3xl font-extrabold text-white">Find your perfect resort</h1>
          <SearchBox initialTab="hotels" compact />
        </div>
        <svg className="pointer-events-none absolute -bottom-px left-0 h-10 w-full text-canvas" viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden>
          <path fill="currentColor" d="M0,26 C240,4 480,44 720,26 C960,8 1200,40 1440,22 L1440,48 L0,48 Z" />
        </svg>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <HotelsBrowser resortsOnly />
      </div>
      <PageMotion />
    </>
  );
}
