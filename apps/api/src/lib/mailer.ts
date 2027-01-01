// Email provider abstraction for verification / password reset.
// Resend is implemented against its HTTP API, but only reports "sent" when
// Resend accepts the message. Without EMAIL_PROVIDER=resend plus
// EMAIL_API_KEY and EMAIL_FROM in the host environment, the mailer is
// honestly not configured and callers must surface that.
export type MailMessage = { to: string; subject: string; text: string };
export type MailResult = { sent: boolean; reason?: "not_configured" | "provider_error" };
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
        body: JSON.stringify({
          from: this.from,
          to: [message.to],
          subject: message.subject,
          text: message.text,
        }),
      });
      // Never log the key, recipient, subject, body, or provider response:
      // verification/reset links inside the body are bearer secrets.
      return response.ok ? { sent: true } : { sent: false, reason: "provider_error" };
    } catch {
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
