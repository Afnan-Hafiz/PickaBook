import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth/helpers'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireAdmin()
  } catch {
    redirect('/?error=unauthorized')
  }
  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <aside className="w-56 shrink-0 border-r border-border/60 bg-muted/20 p-4 hidden md:block">
        <nav className="space-y-1" aria-label="Admin navigation">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">Admin</p>
          {[
            { href: '/admin', label: 'Dashboard' },
            { href: '/admin/books', label: 'Books' },
            { href: '/admin/books/new', label: 'Add Book' },
            { href: '/admin/genres', label: 'Genres' },
            { href: '/admin/deliveries', label: 'Deliveries' },
          ].map((item) => (
            <a key={item.href} href={item.href}
              className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent transition-colors">
              {item.label}
            </a>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0 p-6">{children}</div>
    </div>
  )
}
