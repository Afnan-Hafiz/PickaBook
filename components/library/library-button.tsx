'use client'

import { useState } from 'react'
import { BookMarked, BookOpen, Check, Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toaster'
import type { ReadingStatus } from '@/types'
import { READING_STATUS_LABELS } from '@/types'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

interface LibraryButtonProps {
  bookId: string
  initialStatus: ReadingStatus | null
  isAuthenticated: boolean
}

export function LibraryButton({ bookId, initialStatus, isAuthenticated }: LibraryButtonProps) {
  const [status, setStatus] = useState<ReadingStatus | null>(initialStatus)
  const [loading, setLoading] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  async function handleAction(newStatus: ReadingStatus | null) {
    if (!isAuthenticated) {
      router.push('/auth/sign-in')
      return
    }

    setLoading(true)
    setShowMenu(false)

    try {
      const res = await fetch('/api/library', {
        method: newStatus ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId, status: newStatus }),
      })

      if (!res.ok) {
        const data = await res.json()
        toast({ variant: 'destructive', title: 'Error', description: data.error ?? 'Action failed.' })
        return
      }

      setStatus(newStatus)
      toast({
        title: newStatus ? `Added to library` : 'Removed from library',
        description: newStatus
          ? `Marked as "${READING_STATUS_LABELS[newStatus]}"`
          : 'Removed from your reading list.',
      })
      router.refresh()
    } catch {
      toast({ variant: 'destructive', title: 'Error', description: 'Something went wrong.' })
    } finally {
      setLoading(false)
    }
  }

  if (status) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-primary/30 text-primary"
            onClick={() => setShowMenu(!showMenu)}
            disabled={loading}
            aria-expanded={showMenu}
            aria-haspopup="listbox"
          >
            <Check className="h-4 w-4" />
            {READING_STATUS_LABELS[status]}
          </Button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} aria-hidden="true" />
              <div role="listbox" aria-label="Reading status options" className="absolute top-full left-0 z-20 mt-1 w-48 rounded-xl border border-border bg-popover p-1 shadow-lg">
                {(Object.entries(READING_STATUS_LABELS) as [ReadingStatus, string][]).map(([s, label]) => (
                  <button
                    key={s}
                    role="option"
                    aria-selected={s === status}
                    onClick={() => handleAction(s)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                      s === status ? 'bg-primary/10 text-primary' : 'hover:bg-accent'
                    )}
                  >
                    {s === status && <Check className="h-3.5 w-3.5" />}
                    {label}
                  </button>
                ))}
                <div className="border-t border-border mt-1 pt-1">
                  <button
                    onClick={() => handleAction(null)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    Remove from library
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={() => isAuthenticated ? setShowMenu(!showMenu) : router.push('/auth/sign-in')}
        disabled={loading}
        aria-expanded={showMenu}
        aria-haspopup={isAuthenticated ? 'listbox' : undefined}
      >
        <Bookmark className="h-4 w-4" />
        Add to Library
      </Button>
      {showMenu && isAuthenticated && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} aria-hidden="true" />
          <div role="listbox" aria-label="Add with reading status" className="absolute top-full left-0 z-20 mt-1 w-48 rounded-xl border border-border bg-popover p-1 shadow-lg">
            {(Object.entries(READING_STATUS_LABELS) as [ReadingStatus, string][]).map(([s, label]) => (
              <button
                key={s}
                role="option"
                aria-selected={false}
                onClick={() => handleAction(s)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
