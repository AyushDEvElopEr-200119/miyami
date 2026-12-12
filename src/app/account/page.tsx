import type { Metadata } from "next";
import AccountDashboard from "@/components/AccountDashboard";
import { PageMotion } from "@/components/Motion";

export const metadata: Metadata = { title: "My account" };

export default function AccountPage() {
  return (
    <>
      <AccountDashboard />
      <PageMotion />
    </>
  );
}
