import type { Metadata } from 'next'
import { Inter, Merriweather } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { Toaster } from '@/components/ui/toaster'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { SplashScreen } from '@/components/providers/splash-screen'
import { createClient } from '@/lib/supabase/server'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const merriweather = Merriweather({
  weight: ['300', '400', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-merriweather',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'PickaBook',
  description:
    'Discover, organize, rate, and download digital books. Send books to your email or Kindle. Your next great read lives here.',
  keywords: ['ebooks', 'digital library', 'book download', 'kindle', 'epub', 'pdf books'],
  icons: {
    icon: [
      { url: '/favicon-logo.png', type: 'image/png' },
    ],
    shortcut: '/favicon-logo.png',
    apple: '/favicon-logo.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'PickaBook',
    title: 'PickaBook',
    description: 'Discover, organize, and download digital books from anywhere.',
  },
  robots: { index: true, follow: true },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    profile = data
  }

  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${merriweather.variable}`}>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <SplashScreen />
          <div className="flex min-h-screen flex-col">
            <Navbar user={user} profile={profile} />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
