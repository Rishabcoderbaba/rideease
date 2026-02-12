import { redirect } from 'next/navigation'
import { getUser, getProfile } from '@/lib/actions/auth'
import { getRides } from '@/lib/actions/rides'
import { RideHistory } from '@/components/ride-history'

export default async function RideHistoryPage() {
  const user = await getUser()
  const profile = await getProfile()

  if (!user) {
    redirect('/auth/login')
  }

  if (profile?.role !== 'user') {
    redirect('/')
  }

  const rides = await getRides()

  return <RideHistory rides={rides} />
}
