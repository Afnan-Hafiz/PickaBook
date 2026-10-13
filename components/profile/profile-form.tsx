'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Save, Tablet, Mail } from 'lucide-react'
import { profileUpdateSchema, type ProfileUpdateInput } from '@/lib/validation/schemas'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/toaster'
import type { Profile } from '@/types'

interface ProfileFormProps {
  profile: Profile
  email: string
}

export function ProfileForm({ profile, email }: ProfileFormProps) {
  const { toast } = useToast()
  const router = useRouter()

  const { register, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      display_name: profile.display_name ?? '',
      preferred_email: profile.preferred_email ?? email ?? '',
      kindle_email: profile.kindle_email ?? '',
    },
  })

  async function onSubmit(data: ProfileUpdateInput) {
    const supabase = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('profiles') as any)
      .update({
        display_name: data.display_name || null,
        preferred_email: data.preferred_email || null,
        kindle_email: data.kindle_email || null,
      })
      .eq('id', profile.id)


    if (error) {
      toast({ variant: 'destructive', title: 'Save failed', description: error.message })
      return
    }

    toast({ title: 'Profile saved', description: 'Your settings have been updated.' })
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-lg">
      <div className="rounded-xl border border-border/60 bg-card p-6 space-y-5">
        <h2 className="font-semibold text-foreground">Account details</h2>

        <div>
          <Label htmlFor="email-display">Email address</Label>
          <Input id="email-display" type="email" value={email} disabled className="mt-1.5 opacity-60" />
          <p className="text-xs text-muted-foreground mt-1">Email cannot be changed here.</p>
        </div>

        <div>
          <Label htmlFor="display_name">Display name</Label>
          <Input id="display_name" type="text" className="mt-1.5" placeholder="Your name" {...register('display_name')} />
          {errors.display_name && <p className="text-xs text-destructive mt-1">{errors.display_name.message}</p>}
        </div>

        <div>
          <Label htmlFor="preferred_email" className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" /> Preferred delivery email
          </Label>
          <Input id="preferred_email" type="email" className="mt-1.5" placeholder="you@example.com" {...register('preferred_email')} />
          <p className="text-xs text-muted-foreground mt-1">Used as the default when sending books to email.</p>
          {errors.preferred_email && <p className="text-xs text-destructive mt-1">{errors.preferred_email.message}</p>}
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-card p-6 space-y-4">
        <div>
          <h2 className="font-semibold text-foreground flex items-center gap-2">
            <Tablet className="h-4 w-4" /> Kindle settings
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            To send books to your Kindle, you need to add our sender address to your Amazon approved senders list.
          </p>
        </div>

        <div className="rounded-lg bg-muted/50 p-4 text-sm space-y-2">
          <p className="font-medium text-sm">Setup steps:</p>
          <ol className="list-decimal list-inside space-y-1 text-muted-foreground text-xs">
            <li>Open Amazon → Manage Your Content and Devices → Preferences</li>
            <li>Scroll to &quot;Personal Document Settings&quot; → Approved Personal Document E-mail List</li>
            <li>Add <strong>{process.env.NEXT_PUBLIC_KINDLE_SENDER_EMAIL ?? 'our sender address'}</strong></li>
            <li>Find your Kindle email under &quot;Send-to-Kindle E-Mail Settings&quot;</li>
            <li>Paste it below and save</li>
          </ol>
        </div>

        <div>
          <Label htmlFor="kindle_email">Your Kindle email address</Label>
          <Input id="kindle_email" type="email" className="mt-1.5" placeholder="yourname@kindle.com" {...register('kindle_email')} />
          {errors.kindle_email && <p className="text-xs text-destructive mt-1">{errors.kindle_email.message}</p>}
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting || !isDirty} className="gap-2">
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {isSubmitting ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  )
}
