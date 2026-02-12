'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MapMock } from '@/components/map-mock'
import { cancelRide } from '@/lib/actions/rides'
import { formatCurrency, formatDistance, vehicleInfo } from '@/lib/utils/ride'
import { Car, Phone, Star, X, LogOut, User } from 'lucide-react'
import { signOut } from '@/lib/actions/auth'
import { useRouter } from 'next/navigation'

interface ActiveRideProps {
  ride: any
}

export function ActiveRide({ ride }: ActiveRideProps) {
  const router = useRouter()
  const [isCancelling, setIsCancelling] = useState(false)

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this ride?')) return

    setIsCancelling(true)
    try {
      await cancelRide(ride.id, 'User cancelled')
      router.refresh()
    } catch (error) {
      console.error('[v0] Cancel error:', error)
    } finally {
      setIsCancelling(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
  }

  const pickupCoords = ride.pickup_location?.coordinates
  const dropCoords = ride.drop_location?.coordinates
  const vehicleType = ride.vehicle_type
  const info = vehicleInfo[vehicleType]

  const statusMessages = {
    requested: 'Searching for a driver...',
    accepted: 'Driver is on the way!',
    arrived: 'Driver has arrived',
    started: 'Ride in progress',
  }

  return (
    <div className="flex min-h-screen">
      {/* Left side - Info */}
      <div className="flex w-full flex-col lg:w-[450px]">
        <div className="border-b bg-background">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-2">
              <Car className="h-6 w-6" />
              <span className="text-xl font-bold">{'RideEase'}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Car className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{statusMessages[ride.status]}</h2>
                <p className="text-sm text-muted-foreground">
                  {info.name} • {formatCurrency(ride.fare || 0)}
                </p>
              </div>
            </div>
          </div>

          {ride.driver && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-base">{'Driver Details'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-semibold">
                        {ride.driver.profile?.name || 'Driver'}
                      </p>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm text-muted-foreground">
                          {ride.driver.rating?.toFixed(1) || '5.0'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button size="icon" variant="outline">
                    <Phone className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-4 space-y-2 border-t pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{'Vehicle'}</span>
                    <span className="font-medium">
                      {ride.driver.vehicle_model || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{'Number'}</span>
                    <span className="font-medium">
                      {ride.driver.vehicle_number}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{'Color'}</span>
                    <span className="font-medium">
                      {ride.driver.vehicle_color || 'N/A'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">{'Trip Details'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-100">
                    <div className="h-3 w-3 rounded-full bg-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{'Pickup'}</p>
                    <p className="text-sm text-muted-foreground">
                      {ride.pickup_address}
                    </p>
                  </div>
                </div>
                <div className="ml-3 h-8 border-l-2 border-dashed border-muted" />
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-100">
                    <div className="h-3 w-3 rounded-full bg-red-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{'Drop'}</p>
                    <p className="text-sm text-muted-foreground">
                      {ride.drop_address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div>
                  <p className="text-sm text-muted-foreground">{'Distance'}</p>
                  <p className="font-semibold">
                    {formatDistance(ride.distance || 0)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{'Fare'}</p>
                  <p className="font-semibold">
                    {formatCurrency(ride.fare || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {ride.status === 'requested' && (
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleCancel}
              disabled={isCancelling}
            >
              <X className="mr-2 h-4 w-4" />
              {isCancelling ? 'Cancelling...' : 'Cancel Ride'}
            </Button>
          )}

          {ride.otp && ride.status === 'arrived' && (
            <Card className="bg-primary/5">
              <CardContent className="pt-6 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {'Share this OTP with driver'}
                </p>
                <p className="mt-2 text-3xl font-bold tracking-widest">
                  {ride.otp}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Right side - Map */}
      <div className="hidden flex-1 lg:block">
        <MapMock
          pickupLat={pickupCoords?.[1]}
          pickupLng={pickupCoords?.[0]}
          dropLat={dropCoords?.[1]}
          dropLng={dropCoords?.[0]}
          pickupAddress={ride.pickup_address}
          dropAddress={ride.drop_address}
          showRoute={true}
        />
      </div>
    </div>
  )
}
