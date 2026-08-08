import nodemailer from 'nodemailer';

interface SendEmailOptions {
  to: string;
  subject: string;
  body: string;
  fromName?: string;
}

interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

function createTransport() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';

  if (!user || !pass) {
    throw new Error('SMTP_USER and SMTP_PASS must be set in environment variables');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
  });
}

export async function sendEmail(opts: SendEmailOptions): Promise<SendEmailResult> {
  const { to, subject, body, fromName = 'FlowPilot AI' } = opts;
  const fromUser = process.env.SMTP_USER || 'noreply@flowpilot.ai';
  const from = `"${fromName}" <${fromUser}>`;

  try {
    // Validate SMTP credentials are configured
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('[EmailService] SMTP credentials not configured — simulating send');
      return {
        success: true,
        messageId: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
    }

    const transport = createTransport();

    const info = await transport.sendMail({
      from,
      to,
      subject,
      text: body,
      html: body
        .split('\n')
        .map(line => `<p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:14px;color:#374151;">${line || '&nbsp;'}</p>`)
        .join(''),
    });

    console.log(`[EmailService] ✓ Email sent to ${to} — Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[EmailService] Send failed:', message);
    return { success: false, error: message };
  }
}

export async function verifySmtpConnection(): Promise<boolean> {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return false;
    const transport = createTransport();
    await transport.verify();
    return true;
  } catch {
    return false;
  }
}
