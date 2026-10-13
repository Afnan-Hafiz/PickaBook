'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function HeroSearch() {
  const [query, setQuery] = useState('')
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (q) {
      router.push(`/explore?q=${encodeURIComponent(q)}`)
    } else {
      router.push('/explore')
    }
  }

  return (
    <form onSubmit={handleSearch} className="flex gap-2" role="search" aria-label="Search books">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" aria-hidden="true" />
        <Input
          ref={inputRef}
          id="hero-search"
          name="q"
          type="search"
          placeholder="Search by title, author, ISBN…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9 h-12 text-base rounded-xl border-border/60 focus:border-primary"
          aria-label="Search query"
          maxLength={200}
        />
      </div>
      <Button type="submit" size="lg" className="h-12 px-6 rounded-xl shrink-0">
        Search
      </Button>
    </form>
  )
}
