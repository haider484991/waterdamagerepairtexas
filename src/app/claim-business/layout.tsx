import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Claim Your Business Listing",
  description:
    "Own or manage a water damage restoration company? Claim its listing on Water Damage Repair USA for free and tell us what to correct. No account needed.",
};

export default function ClaimBusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
