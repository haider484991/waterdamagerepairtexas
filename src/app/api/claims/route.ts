import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db, businessClaims, businesses } from "@/lib/db";
import { eq } from "drizzle-orm";
import { getBusinessById } from "@/lib/local-data";
import { getSiteUrl } from "@/lib/site-url";

// Same roles as the list in the claim form.
const ROLES = {
  owner: "Owner",
  manager: "Manager",
  employee: "Authorized employee",
  marketing: "Marketing representative",
} as const;

const claimSchema = z.object({
  businessId: z.string().max(100),
  name: z.string().trim().min(1).max(200),
  role: z.enum(["owner", "manager", "employee", "marketing"]),
  phone: z.string().trim().min(1).max(50),
  email: z.string().trim().max(254).email(),
  notes: z.string().trim().max(5_000).optional(),
});

// Emails a claim to the site owner. Uses the same mail account and inbox as /api/contact and /api/advertise.
// The listings come from src/data/businesses.json and not from the database, so a claim has no row to
// belong to and the visitor needs no account: the email is the claim.
export async function POST(request: Request) {
  const parsed = claimSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your name, role, phone number and email address" },
      { status: 400 }
    );
  }

  const { businessId, name, role, phone, email, notes } = parsed.data;
  const listing = getBusinessById(businessId);

  if (!listing) {
    return NextResponse.json({ error: "Business not found" }, { status: 404 });
  }

  try {
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    const to = process.env.CONTACT_EMAIL || process.env.GMAIL_USER;

    if (!user || !pass || !to) {
      throw new Error("email configuration missing on server");
    }

    const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Water Damage Repair USA";
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
      // Give up in seconds, so the visitor sees the error instead of a form that never answers.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    // Only the owner gets an email. A copy to the address typed in the form would let
    // anyone send mail in our name to a stranger.
    // What the visitor typed comes last, so it cannot pass for the lines above it.
    await transporter.sendMail({
      from: `"${siteName}" <${user}>`,
      to,
      replyTo: email,
      subject: `New claim: ${listing.name}, ${listing.city}`,
      text: [
        `Somebody says this listing on ${siteName} is theirs.`,
        "",
        "THE LISTING",
        `Name: ${listing.name}`,
        `Address: ${listing.address}`,
        `City: ${listing.city}, ${listing.state}`,
        `Phone: ${listing.phone || "None"}`,
        `Website: ${listing.website || "None"}`,
        `Page: ${getSiteUrl()}/business/${listing.slug}`,
        "",
        "WHAT TO DO",
        listing.phone
          ? "1. Call the phone number of the listing, not the person's own number, and ask if the claim is right."
          : "1. The listing has no phone number. Look up the company's number yourself, do not use the person's own, and ask if the claim is right.",
        "2. Reply to this email to tell the person. The site sends them nothing.",
        "3. Listings are changed by hand, so forward any correction to your web developer.",
        "",
        "THE PERSON",
        `Name: ${name}`,
        `Role: ${ROLES[role]}`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        "",
        "Notes:",
        notes || "None",
      ].join("\n"),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Claim email failed:", error);
    return NextResponse.json(
      { error: "We could not send your claim. Please try again in a few minutes." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get user's claims
    const claims = await db
      .select({
        claim: businessClaims,
        business: businesses,
      })
      .from(businessClaims)
      .leftJoin(businesses, eq(businessClaims.businessId, businesses.id))
      .where(eq(businessClaims.userId, session.user.id));

    const formattedClaims = claims.map((c) => ({
      ...c.claim,
      business: c.business,
    }));

    return NextResponse.json(formattedClaims);
  } catch (error) {
    console.error("Error fetching claims:", error);
    return NextResponse.json(
      { error: "Failed to fetch claims" },
      { status: 500 }
    );
  }
}
