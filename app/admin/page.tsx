import { redirect } from 'next/navigation'
import { getUser, getProfile } from '@/lib/actions/auth'
import { AdminDashboard } from '@/components/admin-dashboard'

export default async function AdminPage() {
  const user = await getUser()
  const profile = await getProfile()

  if (!user) {
    redirect('/auth/login')
  }

  if (profile?.role !== 'admin') {
    redirect('/')
  }

  return <AdminDashboard />
}
