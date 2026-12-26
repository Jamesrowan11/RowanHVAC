import { describe, it, expect, vi, beforeEach } from "vitest";

const create = vi.fn().mockResolvedValue({});
const sendEmail = vi.fn().mockResolvedValue({ status: "SENT" });
vi.mock("@/lib/prisma", () => ({ prisma: { request: { create: (a: unknown) => create(a) } } }));
vi.mock("@/lib/email", () => ({ sendEmail: (a: unknown) => sendEmail(a) }));

import { saveQuote, quoteNotifyAddress } from "@/lib/quote";

function form(fields: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}
const good = { name: "Pat Smith", phone: "410-555-0101", email: "Pat@Example.com", serviceNeeded: "Heat Pump", message: "No heat upstairs" };

beforeEach(() => {
  create.mockClear();
  sendEmail.mockClear();
  delete process.env.QUOTE_NOTIFY_EMAIL;
});

describe("quote form email", () => {
  it("saves the request and emails info@ with reply-to the customer", async () => {
    const r = await saveQuote(form(good), "10.0.0.1");
    expect(r.ok).toBe(true);
    expect(create).toHaveBeenCalledOnce();
    const mail = sendEmail.mock.calls[0][0];
    expect(mail.to).toEqual(["info@rowanheatingandair.com"]);
    expect(mail.replyTo).toBe("pat@example.com");
    expect(mail.subject).toBe("New quote request: Heat Pump - Pat Smith");
    expect(mail.body).toContain("410-555-0101");
    expect(mail.body).toContain("No heat upstairs");
  });

  it("still succeeds when the email fails", async () => {
    sendEmail.mockRejectedValueOnce(new Error("smtp down"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await saveQuote(form(good), "10.0.0.2")).ok).toBe(true);
    expect(create).toHaveBeenCalledOnce();
  });

  it("sends nothing for an invalid form", async () => {
    const r = await saveQuote(form({ ...good, email: "nope" }), "10.0.0.3");
    expect(r.ok).toBe(false);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("can be pointed elsewhere with QUOTE_NOTIFY_EMAIL", () => {
    process.env.QUOTE_NOTIFY_EMAIL = "office@rowanheatingandair.com";
    expect(quoteNotifyAddress()).toBe("office@rowanheatingandair.com");
  });
});
