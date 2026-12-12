"use server";

import { headers } from "next/headers";
import { clientIpFromHeaders } from "@/lib/rateLimit";
import { saveQuote, type QuoteFormState } from "@/lib/quote";

export type { QuoteFormState };

export async function submitQuoteRequest(
  _prev: QuoteFormState,
  formData: FormData,
): Promise<QuoteFormState> {
  return saveQuote(formData, clientIpFromHeaders(await headers()));
}
