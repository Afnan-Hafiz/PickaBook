/**
 * Email delivery adapter.
 * Supports two providers:
 *   - "resend"  — real transactional email via Resend API
 *   - "mock"    — logs to console; used in development
 *
 * The provider is selected by the EMAIL_PROVIDER env variable.
 * Never expose API keys to the browser.
 */

export interface EmailAttachment {
  filename: string
  content: Buffer | string
  contentType: string
}

export interface EmailPayload {
  to: string
  subject: string
  html: string
  text?: string
  attachments?: EmailAttachment[]
}

export interface EmailResult {
  success: boolean
  messageId?: string
  status: 'sent' | 'queued' | 'failed'
  error?: string
}

// ─── Mock provider ────────────────────────────────────────────────────────────

async function sendMock(payload: EmailPayload): Promise<EmailResult> {
  console.log('[MockEmailProvider] Would send email:', {
    to: payload.to,
    subject: payload.subject,
    attachments: payload.attachments?.map((a) => a.filename),
  })
  return {
    success: true,
    messageId: `mock-${Date.now()}`,
    status: 'sent',
  }
}

// ─── Resend provider ──────────────────────────────────────────────────────────

async function sendResend(payload: EmailPayload): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_EMAIL ?? 'PickaBook <noreply@pickabook.app>'

  if (!apiKey || apiKey.startsWith('re_placeholder')) {
    console.warn('[ResendProvider] RESEND_API_KEY not configured — using mock fallback')
    return sendMock(payload)
  }

  try {
    const { Resend } = await import('resend')
    const resend = new Resend(apiKey)

    const result = await resend.emails.send({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      attachments: payload.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content as Buffer,
      })),
    })

    if (result.error) {
      console.error('[ResendProvider]', result.error)
      return { success: false, status: 'failed', error: result.error.message }
    }

    return {
      success: true,
      messageId: result.data?.id,
      status: 'sent',
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[ResendProvider] unexpected:', message)
    return { success: false, status: 'failed', error: message }
  }
}

// ─── Public interface ─────────────────────────────────────────────────────────

export async function sendEmail(payload: EmailPayload): Promise<EmailResult> {
  const provider = process.env.EMAIL_PROVIDER ?? 'mock'

  switch (provider) {
    case 'resend':
      return sendResend(payload)
    case 'mock':
    default:
      return sendMock(payload)
  }
}

/**
 * Build a simple transactional email for book delivery.
 */
export function buildBookDeliveryEmail(opts: {
  bookTitle: string
  authorName: string
  downloadUrl?: string
  isKindle?: boolean
}): Pick<EmailPayload, 'subject' | 'html' | 'text'> {
  const subject = opts.isKindle
    ? `Your Kindle book: ${opts.bookTitle}`
    : `Your book: ${opts.bookTitle}`

  const greeting = opts.isKindle
    ? 'Your book has been sent to your Kindle.'
    : 'Your book is ready to download.'

  const html = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><title>${subject}</title></head>
    <body style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #2d2d2d; background: #fefdf8;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="font-size: 24px; color: #15803d; margin: 0;">📚 PickaBook</h1>
      </div>
      <h2 style="font-size: 20px; margin-bottom: 8px;">${greeting}</h2>
      <p style="color: #555; margin-bottom: 4px;"><strong>${opts.bookTitle}</strong></p>
      <p style="color: #888; font-size: 14px; margin-top: 0;">by ${opts.authorName}</p>
      ${
        opts.downloadUrl
          ? `<div style="margin: 32px 0;">
               <a href="${opts.downloadUrl}" style="background: #15803d; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-size: 15px;">
                 Download Book
               </a>
             </div>
             <p style="font-size: 12px; color: #aaa;">This download link expires in 1 hour. If it has expired, please request a new download from PickaBook.</p>`
          : `<p>Your book has been attached to this email. Save it to your device or Kindle library.</p>`
      }
      <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0;">
      <p style="font-size: 12px; color: #aaa; text-align: center;">
        © ${new Date().getFullYear()} PickaBook. All rights reserved.
      </p>
    </body>
    </html>
  `

  const text = `${greeting}\n\n${opts.bookTitle} by ${opts.authorName}\n\n${
    opts.downloadUrl ? `Download: ${opts.downloadUrl}\n\nThis link expires in 1 hour.` : ''
  }`

  return { subject, html, text }
}
