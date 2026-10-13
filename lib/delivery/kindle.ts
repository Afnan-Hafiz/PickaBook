/**
 * Kindle delivery adapter.
 *
 * Amazon's Send-to-Kindle service accepts emails sent from verified addresses
 * to the user's @kindle.com address. This adapter reuses the email provider
 * to submit the document as an email attachment.
 *
 * IMPORTANT: The user must have added the sender address
 * (KINDLE_SENDER_EMAIL) to their Amazon approved senders list at:
 * https://www.amazon.com/myk#/home → Preferences → Personal Document Settings
 *
 * Supported formats: epub, mobi, azw3, pdf
 * Max file size recommended by Amazon: 50MB
 */

import { sendEmail, type EmailResult } from './email'
import type { FileFormat } from '@/types'

const KINDLE_SUPPORTED_FORMATS: FileFormat[] = ['epub', 'mobi', 'azw3', 'pdf']
const KINDLE_MAX_SIZE_BYTES = 50 * 1024 * 1024 // 50MB

export interface KindleDeliveryOptions {
  kindleEmail: string
  bookTitle: string
  authorName: string
  fileBuffer: Buffer
  fileName: string
  format: FileFormat
  fileSizeBytes: number
}

export interface KindleDeliveryResult {
  success: boolean
  status: 'submitted' | 'failed' | 'unsupported_format' | 'file_too_large'
  messageId?: string
  error?: string
  setupRequired?: boolean
}

/**
 * Check if a format is supported for Kindle delivery.
 */
export function isKindleCompatible(format: FileFormat): boolean {
  return KINDLE_SUPPORTED_FORMATS.includes(format)
}

/**
 * Send a book file to a Kindle device via email.
 * Returns accurate status — never claims success if the email provider failed.
 */
export async function sendToKindle(
  opts: KindleDeliveryOptions
): Promise<KindleDeliveryResult> {
  // Validate format
  if (!isKindleCompatible(opts.format)) {
    return {
      success: false,
      status: 'unsupported_format',
      error: `${opts.format.toUpperCase()} is not supported by Amazon Send to Kindle. Supported formats: ${KINDLE_SUPPORTED_FORMATS.join(', ')}.`,
    }
  }

  // Validate file size
  if (opts.fileSizeBytes > KINDLE_MAX_SIZE_BYTES) {
    return {
      success: false,
      status: 'file_too_large',
      error: `File is too large for Kindle delivery (${Math.round(opts.fileSizeBytes / 1024 / 1024)}MB). Maximum supported size is 50MB.`,
    }
  }

  const kindleSender = process.env.KINDLE_SENDER_EMAIL
  if (!kindleSender || kindleSender === 'send@pickabook.app') {
    return {
      success: false,
      status: 'failed',
      error: 'Kindle delivery is not configured on this server.',
      setupRequired: true,
    }
  }

  const result: EmailResult = await sendEmail({
    to: opts.kindleEmail,
    subject: opts.bookTitle, // Amazon uses the subject as the document title
    html: `<p>Your document "${opts.bookTitle}" by ${opts.authorName} has been sent to your Kindle from PickaBook.</p>`,
    text: `Your document "${opts.bookTitle}" by ${opts.authorName} has been sent to your Kindle from PickaBook.`,
    attachments: [
      {
        filename: opts.fileName,
        content: opts.fileBuffer,
        contentType: getKindleMimeType(opts.format),
      },
    ],
  })

  if (!result.success) {
    return {
      success: false,
      status: 'failed',
      error: result.error ?? 'Failed to submit document to Kindle delivery service.',
    }
  }

  return {
    success: true,
    status: 'submitted',
    messageId: result.messageId,
  }
}

function getKindleMimeType(format: FileFormat): string {
  const mimeTypes: Record<string, string> = {
    epub: 'application/epub+zip',
    mobi: 'application/x-mobipocket-ebook',
    azw3: 'application/vnd.amazon.mobi8-ebook',
    pdf: 'application/pdf',
  }
  return mimeTypes[format] ?? 'application/octet-stream'
}

/**
 * Instructions shown to users who haven't configured Kindle delivery.
 */
export const KINDLE_SETUP_INSTRUCTIONS = [
  'Find your Kindle email address in your Kindle device settings or at amazon.com/myk (Devices tab).',
  'Visit amazon.com/myk → Preferences → Personal Document Settings → Approved Personal Document E-mail List.',
  `Add <strong>${process.env.KINDLE_SENDER_EMAIL ?? 'the PickaBook sender address'}</strong> to your approved senders.`,
  'Return to this page and save your Kindle email in your profile settings.',
  'You can then send eligible books directly to your Kindle.',
]
