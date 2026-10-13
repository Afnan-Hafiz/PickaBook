'use client'

import { useState } from 'react'
import { Download, Mail, Tablet, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toaster'
import type { BookFile, Profile, BookFull } from '@/types'
import { getFileFormatLabel, formatFileSize } from '@/lib/utils'
import { KINDLE_SUPPORTED_FORMATS } from '@/types'
import { useRouter } from 'next/navigation'

interface DeliverySectionProps {
  book: BookFull
  files: BookFile[]
  isAuthenticated: boolean
  userProfile: Profile | null
}

export function DeliverySection({ book, files, isAuthenticated, userProfile }: DeliverySectionProps) {
  const [selectedFile, setSelectedFile] = useState<BookFile | null>(files[0] ?? null)
  const [downloading, setDownloading] = useState(false)
  const [emailDialogOpen, setEmailDialogOpen] = useState(false)
  const [kindleDialogOpen, setKindleDialogOpen] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  if (files.length === 0) {
    return (
      <div className="rounded-xl border border-border/60 bg-muted/30 p-4 flex items-center gap-3 text-sm text-muted-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>No downloadable files are available for this book.</span>
      </div>
    )
  }

  async function handleDownload() {
    if (!isAuthenticated) { router.push('/auth/sign-in'); return }
    if (!selectedFile) return
    setDownloading(true)
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: book.id, fileId: selectedFile.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast({ variant: 'destructive', title: 'Download failed', description: data.error ?? 'Could not prepare download.' })
        return
      }
      window.open(data.url, '_blank', 'noopener,noreferrer')
    } catch {
      toast({ variant: 'destructive', title: 'Error', description: 'Download failed. Please try again.' })
    } finally {
      setDownloading(false)
    }
  }

  const canEmail = selectedFile?.rights === 'email_allowed' || selectedFile?.rights === 'all_allowed'
  const canKindle = selectedFile
    ? (selectedFile.rights === 'kindle_allowed' || selectedFile.rights === 'all_allowed') &&
      KINDLE_SUPPORTED_FORMATS.includes(selectedFile.file_format as typeof KINDLE_SUPPORTED_FORMATS[number])
    : false

  return (
    <div className="space-y-4">
      {/* File selector */}
      {files.length > 1 && (
        <div>
          <Label className="mb-2 block text-sm">Choose format</Label>
          <div className="flex flex-wrap gap-2">
            {files.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFile(f)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  selectedFile?.id === f.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border hover:border-primary/50 text-foreground'
                }`}
              >
                {getFileFormatLabel(f.file_format)}
                {f.file_size_bytes ? ` · ${formatFileSize(f.file_size_bytes)}` : ''}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={handleDownload}
          disabled={downloading || !selectedFile}
          className="gap-2"
          aria-label={`Download ${book.title} as ${selectedFile ? getFileFormatLabel(selectedFile.file_format) : 'file'}`}
        >
          {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {downloading ? 'Preparing…' : 'Download'}
        </Button>

        <Button
          variant="outline"
          onClick={() => isAuthenticated ? setEmailDialogOpen(true) : router.push('/auth/sign-in')}
          disabled={!canEmail}
          title={!canEmail ? 'Email delivery not permitted for this file' : undefined}
          className="gap-2"
        >
          <Mail className="h-4 w-4" />
          Send to Email
        </Button>

        <Button
          variant="outline"
          onClick={() => isAuthenticated ? setKindleDialogOpen(true) : router.push('/auth/sign-in')}
          disabled={!canKindle}
          title={!canKindle ? 'Kindle delivery not available for this format' : undefined}
          className="gap-2"
        >
          <Tablet className="h-4 w-4" />
          Send to Kindle
        </Button>
      </div>

      {!isAuthenticated && (
        <p className="text-xs text-muted-foreground">
          <a href="/auth/sign-in" className="underline hover:text-primary">Sign in</a> to download or deliver books.
        </p>
      )}

      {/* Email dialog */}
      <EmailDeliveryDialog
        open={emailDialogOpen}
        onClose={() => setEmailDialogOpen(false)}
        book={book}
        file={selectedFile}
        defaultEmail={userProfile?.preferred_email ?? ''}
      />

      {/* Kindle dialog */}
      <KindleDeliveryDialog
        open={kindleDialogOpen}
        onClose={() => setKindleDialogOpen(false)}
        book={book}
        file={selectedFile}
        kindleEmail={userProfile?.kindle_email ?? ''}
        hasKindleEmail={!!userProfile?.kindle_email}
      />
    </div>
  )
}

// ─── Email Delivery Dialog ────────────────────────────────────────────────────

function EmailDeliveryDialog({
  open, onClose, book, file, defaultEmail,
}: {
  open: boolean; onClose: () => void; book: BookFull; file: BookFile | null; defaultEmail: string
}) {
  const [email, setEmail] = useState(defaultEmail)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const { toast } = useToast()

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/deliver/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: book.id, fileId: file.id, email }),
      })
      const data = await res.json()
      if (res.ok) {
        setResult({ success: true, message: data.message ?? 'Book sent! Check your inbox.' })
      } else {
        setResult({ success: false, message: data.error ?? 'Failed to send book.' })
      }
    } catch {
      setResult({ success: false, message: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { onClose(); setResult(null) } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send to Email</DialogTitle>
          <DialogDescription>
            We&apos;ll send <strong>{book.title}</strong> to the email address you specify.
          </DialogDescription>
        </DialogHeader>
        {result ? (
          <div className={`flex items-start gap-3 rounded-lg p-4 ${result.success ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
            {result.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
            <p className="text-sm">{result.message}</p>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <Label htmlFor="delivery-email">Email address</Label>
              <Input
                id="delivery-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="mt-1.5"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={loading || !email} className="gap-2">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {loading ? 'Sending…' : 'Send Book'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ─── Kindle Delivery Dialog ───────────────────────────────────────────────────

function KindleDeliveryDialog({
  open, onClose, book, file, kindleEmail, hasKindleEmail,
}: {
  open: boolean; onClose: () => void; book: BookFull; file: BookFile | null; kindleEmail: string; hasKindleEmail: boolean
}) {
  const [email, setEmail] = useState(kindleEmail)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/deliver/kindle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: book.id, fileId: file.id, kindleEmail: email }),
      })
      const data = await res.json()
      if (res.ok) {
        setResult({ success: true, message: data.message ?? 'Submitted to your Kindle!' })
      } else {
        setResult({ success: false, message: data.error ?? 'Failed to send to Kindle.' })
      }
    } catch {
      setResult({ success: false, message: 'Network error. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { onClose(); setResult(null) } }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Send to Kindle</DialogTitle>
          <DialogDescription>
            Send <strong>{book.title}</strong> to your Kindle device via Amazon&apos;s Send to Kindle service.
          </DialogDescription>
        </DialogHeader>

        {!hasKindleEmail && !result && (
          <div className="rounded-lg bg-muted p-4 text-sm space-y-2">
            <p className="font-medium">Setup required</p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground text-xs">
              <li>Find your Kindle email in Amazon account → Devices</li>
              <li>Go to amazon.com/myk → Preferences → Approved Personal Document Senders</li>
              <li>Add our sender address to the approved list</li>
              <li>Save your Kindle email in your <a href="/profile" className="underline text-primary">profile settings</a></li>
            </ol>
          </div>
        )}

        {result ? (
          <div className={`flex items-start gap-3 rounded-lg p-4 ${result.success ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'}`}>
            {result.success ? <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" /> : <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />}
            <p className="text-sm">{result.message}</p>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <Label htmlFor="kindle-email">Kindle email address</Label>
              <Input
                id="kindle-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@kindle.com"
                required
                className="mt-1.5"
              />
              <p className="text-xs text-muted-foreground mt-1">Usually ends in @kindle.com</p>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
              <Button type="submit" disabled={loading || !email} className="gap-2">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Tablet className="h-4 w-4" />}
                {loading ? 'Sending…' : 'Send to Kindle'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
