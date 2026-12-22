import type { Metadata } from "next";
import { getBusinessById } from "@/lib/local-data";
import { ClaimForm } from "./ClaimForm";

export const metadata: Metadata = { title: "Claim Your Business Listing" };

// "Claim this listing" on a company's page opens this form with ?business=<listing id>.
export default async function ClaimPage({
  searchParams,
}: {
  searchParams: Promise<{ business?: string | string[] }>;
}) {
  const { business: id } = await searchParams;
  const listing = typeof id === "string" ? getBusinessById(id) : null;

  return (
    <ClaimForm
      preselected={
        listing && {
          id: listing.id,
          name: listing.name,
          address: listing.address,
          city: listing.city,
          state: listing.state,
          ratingAvg: listing.ratingAvg,
          reviewCount: listing.reviewCount,
        }
      }
    />
  );
}
