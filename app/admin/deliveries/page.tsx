import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import type { Metadata } from 'next'
import type { GenreRow, DeliveryRecordRow } from '@/types/database'

export const metadata: Metadata = { title: 'Delivery History' }

export default async function AdminDeliveriesPage() {
  const supabase = await createClient()

  const { data: rawRecords } = await supabase
    .from('delivery_records')
    .select('id, delivery_method, recipient_email, status, failure_reason, created_at, books(title, slug)')
    .order('created_at', { ascending: false })
    .limit(50)

  type DeliveryEntry = Pick<DeliveryRecordRow, 'id' | 'delivery_method' | 'recipient_email' | 'status' | 'failure_reason' | 'created_at'> & {
    books: { title: string; slug: string } | null
  }

  const records = (rawRecords ?? []) as DeliveryEntry[]

  const statusColors: Record<string, string> = {
    sent: 'text-primary',
    delivered: 'text-primary',
    failed: 'text-destructive',
    bounced: 'text-destructive',
    pending: 'text-muted-foreground',
    queued: 'text-amber-600',
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold">Delivery Records</h1>

      <div className="rounded-xl border border-border/60 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 border-b border-border/60">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Book</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Method</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Recipient</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground hidden lg:table-cell">Failure reason</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-border/30 last:border-0 hover:bg-muted/20">
                <td className="px-4 py-3 font-medium max-w-[180px] truncate">{r.books?.title ?? '—'}</td>
                <td className="px-4 py-3 capitalize">{r.delivery_method}</td>
                <td className="px-4 py-3 text-muted-foreground max-w-[160px] truncate">{r.recipient_email ?? '—'}</td>
                <td className={`px-4 py-3 font-medium capitalize ${statusColors[r.status] ?? ''}`}>{r.status}</td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell max-w-[200px] truncate">{r.failure_reason ?? '—'}</td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No delivery records yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
