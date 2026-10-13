import Link from 'next/link'
import Image from 'next/image'

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-serif text-lg font-bold text-primary">
              <Image src="/favicon-logo.png" alt="PickaBook logo" width={24} height={24} className="object-contain" />
              <span>PickaBook</span>
            </Link>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Your cloud-based digital library. Discover, organize, and read books from anywhere.
            </p>
          </div>

          {/* Discover */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">Discover</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/explore" className="hover:text-primary transition-colors">Browse Books</Link></li>
              <li><Link href="/genres" className="hover:text-primary transition-colors">Genres</Link></li>
              <li><Link href="/explore?sort=top_rated" className="hover:text-primary transition-colors">Top Rated</Link></li>
              <li><Link href="/explore?sort=newest" className="hover:text-primary transition-colors">New Arrivals</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">Account</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/auth/sign-in" className="hover:text-primary transition-colors">Sign In</Link></li>
              <li><Link href="/auth/sign-up" className="hover:text-primary transition-colors">Create Account</Link></li>
              <li><Link href="/library" className="hover:text-primary transition-colors">My Library</Link></li>
              <li><Link href="/profile" className="hover:text-primary transition-colors">Profile Settings</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-4">Info</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">About</Link></li>
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/60 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} PickaBook. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Book files are provided for personal use only. Respect copyright laws.
          </p>
        </div>
      </div>
    </footer>
  )
}
