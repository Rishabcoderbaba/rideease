'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MapMock } from '@/components/map-mock'
import { updateRideStatus, verifyOTP } from '@/lib/actions/driver'
import { formatCurrency, formatDistance } from '@/lib/utils/ride'
import { Car, MapPin, Navigation, Phone, User, CheckCircle2, Loader2 } from 'lucide-react'

interface DriverActiveRideProps {
  ride: any
  driver: any
}

export function DriverActiveRide({ ride, driver }: DriverActiveRideProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [otpInput, setOtpInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const pickupCoords = ride.pickup_location?.coordinates
  const dropCoords = ride.drop_location?.coordinates

  const handleStatusUpdate = async (status: 'arrived' | 'started' | 'completed') => {
    setIsLoading(true)
    setError(null)

    try {
      if (status === 'started') {
        // Verify OTP before starting ride
        await verifyOTP(ride.id, otpInput)
      }

      await updateRideStatus(ride.id, status)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status')
    } finally {
      setIsLoading(false)
    }
  }

  const statusMessages = {
    accepted: 'Navigate to pickup location',
    arrived: 'Waiting for rider',
    started: 'Trip in progress',
  }

  const nextActions = {
    accepted: { label: 'Mark as Arrived', action: () => handleStatusUpdate('arrived') },
    arrived: { label: 'Start Trip', action: () => handleStatusUpdate('started'), needsOTP: true },
    started: { label: 'Complete Trip', action: () => handleStatusUpdate('completed') },
  }

  const currentAction = nextActions[ride.status]

  return (
    <div className="flex min-h-screen">
      {/* Left side - Info */}
      <div className="flex w-full flex-col lg:w-[450px]">
        <div className="border-b bg-background">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-2">
              <Car className="h-6 w-6" />
              <span className="text-xl font-bold">{'Active Ride'}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className="text-sm font-medium">{formatCurrency(ride.fare || 0)}</div>
                <div className="text-xs text-muted-foreground">{formatDistance(ride.distance || 0)}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{statusMessages[ride.status]}</h2>
                <p className="text-sm text-muted-foreground capitalize">{ride.status}</p>
              </div>
            </div>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">{'Rider Details'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold">{ride.user?.name || 'Rider'}</p>
                    <p className="text-sm text-muted-foreground">{ride.user?.phone}</p>
                  </div>
                </div>
                <Button size="icon" variant="outline">
                  <Phone className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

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
                    <p className="text-sm text-muted-foreground">{ride.pickup_address}</p>
                  </div>
                </div>
                <div className="ml-3 h-8 border-l-2 border-dashed border-muted" />
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-100">
                    <div className="h-3 w-3 rounded-full bg-red-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{'Drop'}</p>
                    <p className="text-sm text-muted-foreground">{ride.drop_address}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div>
                  <p className="text-sm text-muted-foreground">{'Distance'}</p>
                  <p className="font-semibold">{formatDistance(ride.distance || 0)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{'Fare'}</p>
                  <p className="font-semibold">{formatCurrency(ride.fare || 0)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {ride.status === 'arrived' && currentAction?.needsOTP && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-base">{'Verify OTP'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="otp">{'Enter OTP from rider'}</Label>
                    <Input
                      id="otp"
                      placeholder="1234"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      maxLength={4}
                      className="text-center text-2xl tracking-widest"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {'Ask the rider to share their 4-digit OTP to start the trip'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {error && (
            <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {currentAction && (
            <Button
              className="w-full"
              size="lg"
              onClick={currentAction.action}
              disabled={isLoading || (currentAction.needsOTP && otpInput.length !== 4)}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {'Updating...'}
                </>
              ) : (
                currentAction.label
              )}
            </Button>
          )}

          {ride.otp && ride.status === 'accepted' && (
            <Card className="mt-4 bg-muted/50">
              <CardContent className="pt-4">
                <p className="text-center text-xs text-muted-foreground">
                  {'Rider OTP (for your reference)'}
                </p>
                <p className="mt-1 text-center text-2xl font-bold tracking-widest">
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
