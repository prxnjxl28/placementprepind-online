// Email provider abstraction for verification / password reset.
// Resend is implemented against its HTTP API, but only reports "sent" when
// Resend accepts the message. Without EMAIL_PROVIDER=resend plus
// EMAIL_API_KEY and EMAIL_FROM in the host environment, the mailer is
// honestly not configured and callers must surface that.
export type MailMessage = { to: string; subject: string; text: string };
export type MailResult = { sent: boolean; reason?: "not_configured" | "provider_error"; providerStatus?: number };
export interface Mailer {
  readonly configured: boolean;
  send(message: MailMessage): Promise<MailResult>;
}

class DisabledMailer implements Mailer {
  readonly configured = false;
  async send(_message: MailMessage): Promise<MailResult> {
    return { sent: false, reason: "not_configured" };
  }
}

type FetchFn = typeof fetch;

class ResendMailer implements Mailer {
  readonly configured = true;
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
    private readonly fetchFn: FetchFn,
  ) {}
  async send(message: MailMessage): Promise<MailResult> {
    try {
      const response = await this.fetchFn("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${this.apiKey}`,
          "content-type": "application/json",
        },
        signal: AbortSignal.timeout(10_000),
        body: JSON.stringify({
          from: this.from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
        }),
      });
      // Log only the provider HTTP status and Resend's machine-readable
      // error name (e.g. validation_error when onboarding@resend.dev is
      // used for a non-owner recipient). Never log the key, recipient,
      // subject, body, or free-text provider message: verification/reset
      // links inside the body are bearer secrets. Without this, a provider
      // rejection was indistinguishable from "no such account" — both
      // surfaced as a generic 202 with silent logs and no Resend log entry.
      if (response.ok) {
        console.log(`[mailer] resend accepted status=${response.status}`);
        return { sent: true, providerStatus: response.status };
      }
      let errorName = "unknown";
      try {
        const data: any = await response.json();
        if (typeof data?.name === "string" && /^[a-z0-9_]+$/i.test(data.name)) errorName = data.name;
      } catch { /* non-JSON provider error body */ }
      console.error(`[mailer] resend rejected status=${response.status} error=${errorName}`);
      return { sent: false, reason: "provider_error", providerStatus: response.status };
    } catch (err: any) {
      console.error(`[mailer] resend request failed error=${err?.name ?? "unknown"}`);
      return { sent: false, reason: "provider_error" };
    }
  }
}

export function createMailer(
  env: Record<string, string | undefined> = process.env,
  fetchFn: FetchFn = fetch,
): Mailer {
  const provider = (env.EMAIL_PROVIDER ?? "").trim().toLowerCase();
  const apiKey = (env.EMAIL_API_KEY ?? "").trim();
  const from = (env.EMAIL_FROM ?? "").trim();
  if (provider === "resend" && apiKey && from) return new ResendMailer(apiKey, from, fetchFn);
  return new DisabledMailer();
}
export const mailer: Mailer = createMailer();
