import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

// Receives the form on /advertise and emails it to the site owner.
// Uses the same mail account and inbox as /api/contact.

// Same names and prices as the package list in the form.
const PACKAGES = {
  basic: "Basic Listing (Free)",
  featured: "Featured Listing ($49/month)",
  premium: "Premium Placement ($99/month)",
  custom: "Custom Package",
} as const;

const advertiseSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  email: z.string().trim().max(254).email("Valid email is required"),
  business: z.string().trim().max(200).optional(),
  phone: z.string().trim().max(200).optional(),
  // The form sends an empty value when no package was picked.
  packageType: z.enum(["", "basic", "featured", "premium", "custom"]).optional(),
  message: z.string().trim().min(1, "Message is required").max(20_000),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = advertiseSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { name, email, business, phone, packageType, message } = parsed.data;

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const to = process.env.CONTACT_EMAIL || process.env.GMAIL_USER;

  if (!user || !pass || !to) {
    console.error("Advertise email failed: email configuration missing on server");
    return NextResponse.json(
      { error: "Email configuration missing on server" },
      { status: 500 }
    );
  }

  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Water Damage Repair USA";
  const packageName = packageType ? PACKAGES[packageType] : "Not chosen";

  try {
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
    await transporter.sendMail({
      from: `"${siteName}" <${user}>`,
      to,
      replyTo: email,
      subject: `New advertising inquiry: ${packageName}, ${business || name}`,
      text: [
        `New advertising inquiry from ${siteName}`,
        "",
        `Package: ${packageName}`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Business: ${business || "Not given"}`,
        `Phone: ${phone || "Not given"}`,
        "",
        "Message:",
        message,
        "",
        "Reply to this email to answer the sender.",
      ].join("\n"),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Advertise email failed:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}
