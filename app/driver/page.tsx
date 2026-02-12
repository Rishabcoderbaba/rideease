import { redirect } from 'next/navigation'
import { getUser, getProfile } from '@/lib/actions/auth'
import { getDriverProfile, getDriverActiveRide } from '@/lib/actions/driver'
import { DriverSetup } from '@/components/driver-setup'
import { DriverDashboard } from '@/components/driver-dashboard'
import { DriverActiveRide } from '@/components/driver-active-ride'

export default async function DriverPage() {
  const user = await getUser()
  const profile = await getProfile()

  if (!user) {
    redirect('/auth/login')
  }

  if (profile?.role !== 'driver') {
    redirect('/')
  }

  const driver = await getDriverProfile()

  if (!driver) {
    return <DriverSetup />
  }

  if (!driver.is_approved) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold">{'Verification Pending'}</h2>
          <p className="mt-2 text-muted-foreground">
            {'Your driver profile is under review. We will notify you once approved.'}
          </p>
        </div>
      </div>
    )
  }

  const activeRide = await getDriverActiveRide()

  return activeRide ? (
    <DriverActiveRide ride={activeRide} driver={driver} />
  ) : (
    <DriverDashboard driver={driver} />
  )
}
