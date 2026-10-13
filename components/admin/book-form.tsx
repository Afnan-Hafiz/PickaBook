'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Upload, Image as ImageIcon, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/toaster'
import { createBook, updateBook, uploadBookFileAction } from '@/app/admin/books/actions'
import type { Genre, Book, BookFile } from '@/types'

interface AdminBookFormProps {
  genres: Genre[]
  book?: Book & { genres?: Genre[]; book_files?: BookFile[] }
}

export function AdminBookForm({ genres, book }: AdminBookFormProps) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [uploadingFile, setUploadingFile] = useState(false)
  const { toast } = useToast()
  const router = useRouter()
  const isEdit = !!book

  const selectedGenreIds = book?.genres?.map((g) => g.id) ?? []

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = isEdit && book
        ? await updateBook(book.id, formData)
        : await createBook(formData)

      if (!result.success) {
        setError(result.error)
        return
      }

      toast({ title: isEdit ? 'Book updated' : 'Book created', description: 'Changes saved successfully.' })
      if (!isEdit) router.push(`/admin/books/${result.bookId}/edit`)
      else router.refresh()
    })
  }

  async function handleFileUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!book) return
    setUploadingFile(true)
    const formData = new FormData(e.currentTarget)
    const result = await uploadBookFileAction(book.id, formData)
    setUploadingFile(false)
    if (result.success) {
      toast({ title: 'File uploaded', description: 'Book file added successfully.' })
      router.refresh()
      ;(e.currentTarget as HTMLFormElement).reset()
    } else {
      toast({ variant: 'destructive', title: 'Upload failed', description: result.error })
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border/60 bg-card p-6">
        <h2 className="font-semibold">Book Details</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" name="title" required defaultValue={book?.title} className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="author">Author *</Label>
            <Input id="author" name="author" required defaultValue={book?.author} className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="publisher">Publisher</Label>
            <Input id="publisher" name="publisher" defaultValue={book?.publisher ?? ''} className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="isbn">ISBN</Label>
            <Input id="isbn" name="isbn" defaultValue={book?.isbn ?? ''} placeholder="9780000000000" className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="publication_date">Publication Date</Label>
            <Input id="publication_date" name="publication_date" type="date" defaultValue={book?.publication_date ?? ''} className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="language">Language</Label>
            <Input id="language" name="language" defaultValue={book?.language ?? 'English'} className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="status">Status</Label>
            <select id="status" name="status" defaultValue={book?.status ?? 'draft'}
              className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div>
          <Label htmlFor="short_summary">Short Summary</Label>
          <Textarea id="short_summary" name="short_summary" defaultValue={book?.short_summary ?? ''} rows={2} className="mt-1.5" />
        </div>

        <div>
          <Label htmlFor="description">Full Description</Label>
          <Textarea id="description" name="description" defaultValue={book?.description ?? ''} rows={5} className="mt-1.5" />
        </div>

        {/* Genres */}
        <div>
          <Label>Genres</Label>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {genres.map((g) => (
              <label key={g.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  name="genre_ids"
                  value={g.id}
                  defaultChecked={selectedGenreIds.includes(g.id)}
                  className="accent-primary"
                />
                {g.name}
              </label>
            ))}
          </div>
        </div>

        {/* Cover image */}
        <div>
          <Label htmlFor="cover_image" className="flex items-center gap-1.5">
            <ImageIcon className="h-3.5 w-3.5" /> Cover Image
          </Label>
          <Input id="cover_image" name="cover_image" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1.5" />
          <p className="text-xs text-muted-foreground mt-1">JPG, PNG, or WebP. Max 5MB.</p>
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
        )}

        <Button type="submit" disabled={isPending} className="gap-2">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create book'}
        </Button>
      </form>

      {/* File upload section — only shown when editing */}
      {isEdit && (
        <div className="rounded-xl border border-border/60 bg-card p-6 space-y-4">
          <h2 className="font-semibold">Book Files</h2>

          {/* Existing files */}
          {book.book_files && book.book_files.length > 0 && (
            <div className="space-y-2">
              {book.book_files.map((f) => (
                <div key={f.id} className="flex items-center justify-between rounded-lg border border-border/60 p-3 text-sm">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span>{f.original_filename ?? f.file_format.toUpperCase()}</span>
                    <span className="text-xs text-muted-foreground">{f.rights}</span>
                    <span className={`text-xs ${f.is_available ? 'text-primary' : 'text-destructive'}`}>
                      {f.is_available ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Upload new file */}
          <form onSubmit={handleFileUpload} className="space-y-3 border-t border-border/60 pt-4">
            <div>
              <Label htmlFor="book_file">Upload Book File</Label>
              <Input id="book_file" name="book_file" type="file"
                accept=".pdf,.epub,.mobi,.azw3,.txt,.djvu" className="mt-1.5" required />
              <p className="text-xs text-muted-foreground mt-1">PDF, EPUB, MOBI, AZW3, TXT, DjVu. Max 100MB.</p>
            </div>

            <div>
              <Label htmlFor="rights">File Rights</Label>
              <select id="rights" name="rights"
                className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="download_only">Download only</option>
                <option value="email_allowed">Email allowed</option>
                <option value="kindle_allowed">Kindle allowed</option>
                <option value="all_allowed">All delivery methods</option>
              </select>
            </div>

            <Button type="submit" variant="outline" size="sm" disabled={uploadingFile} className="gap-2">
              {uploadingFile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploadingFile ? 'Uploading…' : 'Upload File'}
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}
