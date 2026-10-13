import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth/helpers'
import { ProfileForm } from '@/components/profile/profile-form'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Profile Settings' }

export default async function ProfilePage() {
  const user = await getCurrentUser()
  if (!user) redirect('/auth/sign-in?redirectTo=/profile')

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-foreground">Profile Settings</h1>
        <p className="mt-2 text-muted-foreground">Manage your account and delivery preferences</p>
      </div>
      <ProfileForm profile={user.profile} email={user.email} />
    </div>
  )
}
