import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Calendar, Globe, Building, BookOpen, Download, Mail, Tablet } from 'lucide-react'
import { getBookBySlug } from '@/lib/services/books'
import { getCurrentUser } from '@/lib/auth/helpers'
import { StarRatingDisplay } from '@/components/books/book-card'
import { StarRatingInput } from '@/components/ratings/star-rating-input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatFileSize, formatRating, getFileFormatLabel } from '@/lib/utils'
import { DeliverySection } from '@/components/delivery/delivery-section'
import { LibraryButton } from '@/components/library/library-button'
import type { Metadata } from 'next'

interface BookPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { slug } = await params
  const book = await getBookBySlug(slug)
  if (!book) return { title: 'Book Not Found' }
  return {
    title: book.title,
    description: book.short_summary ?? book.description ?? undefined,
    openGraph: {
      title: `${book.title} by ${book.author}`,
      description: book.short_summary ?? undefined,
    },
  }
}

export default async function BookPage({ params }: BookPageProps) {
  const { slug } = await params
  const user = await getCurrentUser()
  const book = await getBookBySlug(slug, user?.id)

  if (!book) notFound()

  const coverUrl = book.cover_image_path
    ? book.cover_image_path.startsWith('http')
      ? book.cover_image_path
      : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/book-covers/${book.cover_image_path}`
    : null

  const hasRatings = book.rating_count > 0
  const availableFiles = book.book_files?.filter((f) => f.is_available) ?? []

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Back */}
      <Link href="/explore" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
        <ArrowLeft className="h-4 w-4" /> Back to library
      </Link>

      <div className="flex flex-col gap-10 lg:flex-row">
        {/* Cover */}
        <div className="flex-shrink-0 mx-auto lg:mx-0">
          <div className="relative w-52 sm:w-64 aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border border-border/60 bg-muted">
            {coverUrl ? (
              <Image
                src={coverUrl}
                alt={`Cover of ${book.title}`}
                fill
                sizes="(max-width: 640px) 208px, 256px"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
                <BookOpen className="h-12 w-12 opacity-30" />
                <span className="text-sm font-medium">{book.title}</span>
              </div>
            )}
          </div>

          {/* Available formats */}
          {availableFiles.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5 justify-center lg:justify-start">
              {availableFiles.map((f) => (
                <Badge key={f.id} variant="outline" className="text-xs">
                  {getFileFormatLabel(f.file_format)}
                  {f.file_size_bytes ? ` · ${formatFileSize(f.file_size_bytes)}` : ''}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Title & Author */}
          <div>
            {book.genres && book.genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {book.genres.map((g) => (
                  <Link key={g.id} href={`/genres/${g.slug}`}>
                    <Badge variant="default" className="text-xs hover:opacity-80 transition-opacity cursor-pointer">
                      {g.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
            <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl leading-tight">
              {book.title}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">by {book.author}</p>
            {book.authors && book.authors.length > 1 && (
              <p className="text-sm text-muted-foreground mt-0.5">
                Also by: {book.authors.filter((a) => a !== book.author).join(', ')}
              </p>
            )}
          </div>

          {/* Rating summary */}
          <div className="flex items-center gap-3 flex-wrap">
            {hasRatings ? (
              <>
                <StarRatingDisplay rating={book.average_rating} size="md" />
                <span className="text-lg font-semibold text-foreground">{formatRating(book.average_rating)}</span>
                <span className="text-sm text-muted-foreground">({book.rating_count} rating{book.rating_count !== 1 ? 's' : ''})</span>
              </>
            ) : (
              <span className="text-sm text-muted-foreground italic">No ratings yet — be the first!</span>
            )}
          </div>

          {/* Summary */}
          {book.short_summary && (
            <p className="text-base text-foreground leading-relaxed font-medium">
              {book.short_summary}
            </p>
          )}

          {book.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {book.description}
            </p>
          )}

          {/* Metadata grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 text-sm border-t border-border/60 pt-6">
            {book.publisher && <MetaItem icon={<Building className="h-4 w-4" />} label="Publisher" value={book.publisher} />}
            {book.publication_date && <MetaItem icon={<Calendar className="h-4 w-4" />} label="Published" value={formatDate(book.publication_date)} />}
            {book.language && <MetaItem icon={<Globe className="h-4 w-4" />} label="Language" value={book.language} />}
            {book.isbn && <MetaItem icon={<BookOpen className="h-4 w-4" />} label="ISBN" value={book.isbn} />}
          </div>

          {/* Actions */}
          <div className="border-t border-border/60 pt-6 space-y-4">
            {/* Library button */}
            <LibraryButton
              bookId={book.id}
              initialStatus={book.library_status ?? null}
              isAuthenticated={!!user}
            />

            {/* Delivery section */}
            <DeliverySection
              book={book}
              files={availableFiles}
              isAuthenticated={!!user}
              userProfile={user?.profile ?? null}
            />
          </div>

          {/* Rating input */}
          <div className="border-t border-border/60 pt-6">
            <StarRatingInput
              bookId={book.id}
              initialRating={book.user_rating ?? null}
              isAuthenticated={!!user}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function MetaItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 min-w-0">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-medium text-foreground truncate">{value}</dd>
      </div>
    </div>
  )
}
