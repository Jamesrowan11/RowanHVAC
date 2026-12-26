import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";
import { sendEmail } from "@/lib/email";

/** Who gets an email for each quote request (QUOTE_NOTIFY_EMAIL can change it). */
export function quoteNotifyAddress(): string {
  return process.env.QUOTE_NOTIFY_EMAIL?.trim() || "info@rowanheatingandair.com";
}

/** A quote request from the website: saved as a NEW request in the portal. */
const schema = z.object({
  name: z.string().min(2, "Please enter your name").max(120),
  phone: z.string().min(7, "Please enter a phone number").max(40),
  email: z.string().email("Please enter a valid email").max(160),
  serviceNeeded: z.string().min(1, "Please choose a service").max(120),
  message: z.string().max(4000).optional(),
});

export type QuoteFormState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

export async function saveQuote(formData: FormData, ip: string): Promise<QuoteFormState> {
  // Throttle abuse: at most 5 submissions per 10 minutes per IP.
  const limit = rateLimit(`quote:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      ok: false,
      error: "You've sent several requests already. Please wait a few minutes, or call us at 410-531-0008.",
    };
  }
  const parsed = schema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    serviceNeeded: formData.get("serviceNeeded"),
    message: formData.get("message") || undefined,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "Please fix the errors below.", fieldErrors };
  }
  const data = parsed.data;
  const name = data.name.trim();
  const phone = data.phone.trim();
  const email = data.email.toLowerCase().trim();
  const message = data.message?.trim() || null;
  await prisma.request.create({
    data: { type: "QUOTE", status: "NEW", name, phone, email, serviceNeeded: data.serviceNeeded, message },
  });
  // Email the office. The request is already saved, so a mail problem never loses it.
  try {
    await sendEmail({
      to: [quoteNotifyAddress()],
      subject: `New quote request: ${data.serviceNeeded} - ${name}`.replace(/[\r\n]+/g, " ").slice(0, 200),
      body: [
        "A new quote request came in from the website.",
        "",
        `Name:     ${name}`,
        `Phone:    ${phone}`,
        `Email:    ${email}`,
        `Service:  ${data.serviceNeeded}`,
        "",
        "Message:",
        message || "(none)",
        "",
        "Reply to this email to answer the customer. It is also in the portal under Requests.",
      ].join("\n"),
      replyTo: email,
      appendSignature: false,
    });
  } catch (err) {
    console.error("[quote] notification email failed:", (err as Error).message);
  }
  return { ok: true };
}
