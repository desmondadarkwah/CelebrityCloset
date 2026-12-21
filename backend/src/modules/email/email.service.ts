import { resend, EMAIL_FROM, EMAIL_DEV_TO } from '../../config/email';

type Email = { to: string; subject: string; html: string; text: string };

// Sends an email. NEVER throws, so a failed email can't break checkout or shipping
export async function sendEmail({ to, subject, html, text }: Email): Promise<void> {
  const isProduction = process.env.NODE_ENV === 'production';

  // In development, every email goes to the developer, never to real customers
  const recipient = !isProduction && EMAIL_DEV_TO ? EMAIL_DEV_TO : to;
  const finalSubject = recipient !== to ? `[DEV → ${to}] ${subject}` : subject;

  if (!resend) {
    console.log(`📧 (email disabled) Would send "${finalSubject}" to ${recipient}`);
    return;
  }

  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: recipient,
      subject: finalSubject,
      html,
      text,
    });
    if (error) throw new Error(error.message);
    console.log(`📧 Sent "${finalSubject}" to ${recipient}`);
  } catch (err) {
    console.error(`📧 Email failed ("${finalSubject}" to ${recipient}):`, err);
  }
}