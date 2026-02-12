import { redirect } from 'next/navigation'
import { getUser, getProfile } from '@/lib/actions/auth'
import { getCurrentRide } from '@/lib/actions/rides'
import { RideBooking } from '@/components/ride-booking'
import { ActiveRide } from '@/components/active-ride'

export default async function RidePage() {
  const user = await getUser()
  const profile = await getProfile()

  if (!user) {
    redirect('/auth/login')
  }

  if (profile?.role !== 'user') {
    redirect('/')
  }

  const currentRide = await getCurrentRide()

  return (
    <div className="flex min-h-screen flex-col">
      {currentRide ? (
        <ActiveRide ride={currentRide} />
      ) : (
        <RideBooking />
      )}
    </div>
  )
}
