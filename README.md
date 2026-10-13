<p align="center">
  <img src="public/splash-logo.png" alt="PickaBook Logo" width="220" />
</p>

# PickaBook

A cloud-based digital library where users can discover, organize, rate, download, and send digital books to email or Kindle devices.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS v3 |
| UI Components | Custom shadcn-style + Radix UI |
| Database | PostgreSQL (Supabase) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Email | Resend (with mock fallback) |
| Kindle | Email-based delivery |
| Validation | Zod + React Hook Form |
| Testing | Vitest + Playwright |
| Deploy | Vercel |

---

## Local Development

### Prerequisites

- Node.js v20+
- A [Supabase](https://supabase.com) project (free tier works)
- (Optional) A [Resend](https://resend.com) account for real email delivery

### 1. Clone and install

```bash
git clone <your-repo>
cd pickabook
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` for dev |
| `RESEND_API_KEY` | Your Resend API key (or leave for mock) |
| `RESEND_FROM_EMAIL` | Verified sender email |
| `EMAIL_PROVIDER` | `mock` (dev) or `resend` (production) |
| `KINDLE_SENDER_EMAIL` | Verified sender for Kindle delivery |
| `SUPABASE_BOOKS_BUCKET` | Supabase Storage bucket name for book files |
| `SUPABASE_COVERS_BUCKET` | Supabase Storage bucket name for covers |

### 3. Set up the database

In your Supabase project → SQL Editor, run these files **in order**:

```
supabase/migrations/001_initial_schema.sql
supabase/seed.sql   ← optional, adds sample books and genres
```

### 4. Set up Supabase Storage

In Supabase → Storage:

1. Create bucket `book-files` — **Private**
2. Create bucket `book-covers` — **Public**
3. In `book-covers` bucket policies, allow public read access

### 5. Bootstrap the first admin

After signing up with your admin email, run in Supabase SQL Editor:

```sql
UPDATE profiles SET role = 'admin' WHERE preferred_email = 'your-email@example.com';
```

### 6. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run type-check   # TypeScript type check
npm run lint         # ESLint
npm test             # Vitest unit tests
npm run test:e2e     # Playwright e2e tests
```

---

## Deployment (Vercel)

1. Push your code to GitHub
2. Create a new Vercel project and connect the repo
3. Add all environment variables from `.env.example` to Vercel project settings
4. Set `EMAIL_PROVIDER=resend` and add a real `RESEND_API_KEY`
5. Set `NEXT_PUBLIC_APP_URL` to your production domain
6. Deploy

### Email / Kindle setup for production

- **Resend:** Verify your sender domain in the Resend dashboard, then set `RESEND_FROM_EMAIL`
- **Kindle:** Set `KINDLE_SENDER_EMAIL` to your verified sender address; instruct users to add it to their Amazon approved senders list

---

## Architecture

```
app/
  (pages)/          — Next.js App Router pages
  api/              — API route handlers (ratings, download, deliver)
  admin/            — Admin-only pages (protected by middleware + server check)
  auth/             — Auth pages (sign-in, sign-up, forgot-password, callback)
components/
  ui/               — Base UI components (Button, Input, Dialog, Toast…)
  layout/           — Navbar, Footer
  books/            — BookCard, StarRatingDisplay, skeletons
  ratings/          — StarRatingInput (interactive)
  delivery/         — DeliverySection, EmailDialog, KindleDialog
  library/          — LibraryButton with reading status picker
  search/           — HeroSearch, SearchFilters
  admin/            — AdminBookForm
  profile/          — ProfileForm
lib/
  supabase/         — Browser client, server client, admin client, middleware
  services/         — books.ts, library.ts (server-side data fetching)
  storage/          — Cloud storage adapter (upload, signed URL generation)
  delivery/         — email.ts, kindle.ts adapters
  auth/             — Server-side auth helpers, rate limiting
  validation/       — Zod schemas for all inputs
  utils.ts          — Shared utility functions
types/              — TypeScript types (database, application)
supabase/
  migrations/       — SQL schema migrations
  seed.sql          — Development sample data
tests/              — Vitest unit tests
e2e/                — Playwright end-to-end tests
```

---

## Security Notes

- All file downloads use short-lived signed URLs (1 hour default)
- Book files are stored in a **private** Supabase Storage bucket
- Row Level Security (RLS) enforces data access at the database level
- Server Actions and API routes validate user identity server-side
- Rate limiting on email/Kindle delivery (5 per hour per user, configurable)
- No secrets are exposed in client-side code
- The `.env.local` file is gitignored

---

## License

See [LICENSE](./LICENSE)