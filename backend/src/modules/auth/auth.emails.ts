import { CLIENT_URL } from '../../config/email';

// Same look as the order emails
function layout(heading: string, body: string): string {
  return `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f7f5f0;font-family:Helvetica,Arial,sans-serif;color:#141414;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f0;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e2da;">
        <tr><td style="padding:28px 32px;border-bottom:1px solid #e5e2da;font-family:Georgia,serif;font-size:24px;">Celebrity Closet</td></tr>
        <tr><td style="padding:32px;">
          <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:26px;font-weight:normal;">${heading}</h1>
          ${body}
        </td></tr>
        <tr><td style="padding:20px 32px;border-top:1px solid #e5e2da;font-size:12px;color:#6b6b6b;">
          Celebrity Closet · Authentic branded fashion, shipped from the UK
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

export function passwordResetEmail(name: string, token: string, minutes: number) {
  const url = `${CLIENT_URL}/account/reset-password?token=${token}`;
  const first = name.split(' ')[0].replace(/[<>&"']/g, '');
  return {
    subject: 'Reset your Celebrity Closet password',
    html: layout(
      'Reset your password',
      `<p style="font-size:15px;line-height:1.6;">Hi ${first}, we received a request to reset your password.</p>
       <p style="margin:28px 0;"><a href="${url}" style="background:#2f3a2f;color:#ffffff;padding:14px 28px;text-decoration:none;font-size:14px;display:inline-block;">Choose a new password</a></p>
       <p style="font-size:14px;color:#6b6b6b;">This link works once and expires in ${minutes} minutes.<br>
       If you didn't ask for this, you can ignore this email. Your password won't change.</p>`
    ),
    text: `Reset your password (link expires in ${minutes} minutes): ${url}\nIf you didn't ask for this, ignore this email.`,
  };
}

export function passwordChangedEmail(name: string) {
  const first = name.split(' ')[0].replace(/[<>&"']/g, '');
  return {
    subject: 'Your Celebrity Closet password was changed',
    html: layout(
      'Password changed',
      `<p style="font-size:15px;line-height:1.6;">Hi ${first}, your password was just changed.</p>
       <p style="font-size:14px;color:#6b6b6b;">If this wasn't you, reset your password straight away from the sign-in page
       (<a href="${CLIENT_URL}/account/forgot-password" style="color:#141414;">${CLIENT_URL}/account/forgot-password</a>)
       and reply to this email so we can help.</p>`
    ),
    text: `Your password was just changed. If this wasn't you, reset it now: ${CLIENT_URL}/account/forgot-password`,
  };
}