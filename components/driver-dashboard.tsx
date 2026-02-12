'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  getAvailableRides,
  acceptRide,
  updateDriverStatus,
  updateDriverLocation,
} from '@/lib/actions/driver'
import { formatCurrency, formatDistance, vehicleInfo } from '@/lib/utils/ride'
import { Car, MapPin, Navigation, Power, LogOut, RefreshCw } from 'lucide-react'
import { signOut } from '@/lib/actions/auth'

export function DriverDashboard({ driver }: { driver: any }) {
  const router = useRouter()
  const [isOnline, setIsOnline] = useState(driver.status === 'online')
  const [rides, setRides] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadRides = async () => {
    try {
      const availableRides = await getAvailableRides()
      setRides(availableRides)
    } catch (err) {
      console.error('[v0] Load rides error:', err)
    }
  }

  useEffect(() => {
    if (isOnline) {
      loadRides()
      const interval = setInterval(loadRides, 5000) // Refresh every 5 seconds
      return () => clearInterval(interval)
    }
  }, [isOnline])

  useEffect(() => {
    if (isOnline && 'geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          updateDriverLocation(position.coords.latitude, position.coords.longitude)
        },
        (error) => {
          console.error('[v0] Geolocation error:', error)
        },
        { enableHighAccuracy: true, maximumAge: 10000 }
      )
      return () => navigator.geolocation.clearWatch(watchId)
    }
  }, [isOnline])

  const handleToggleOnline = async () => {
    setIsLoading(true)
    try {
      const newStatus = isOnline ? 'offline' : 'online'
      await updateDriverStatus(newStatus)
      setIsOnline(!isOnline)
      if (!isOnline) {
        loadRides()
      } else {
        setRides([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAcceptRide = async (rideId: string) => {
    setIsLoading(true)
    setError(null)
    try {
      await acceptRide(rideId)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept ride')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Car className="h-6 w-6" />
            <span className="text-xl font-bold">{'RideEase Driver'}</span>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant={isOnline ? 'default' : 'outline'}
              onClick={handleToggleOnline}
              disabled={isLoading}
            >
              <Power className="mr-2 h-4 w-4" />
              {isOnline ? 'Go Offline' : 'Go Online'}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-6">
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Status'}</CardTitle>
              <Power className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isOnline ? 'Online' : 'Offline'}
              </div>
              <p className="text-xs text-muted-foreground">
                {isOnline ? 'Ready to accept rides' : 'Not accepting rides'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Total Rides'}</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{driver.total_rides || 0}</div>
              <p className="text-xs text-muted-foreground">
                {'Completed successfully'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Rating'}</CardTitle>
              <span className="text-2xl">{'⭐'}</span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {driver.rating?.toFixed(1) || '5.0'}
              </div>
              <p className="text-xs text-muted-foreground">
                {'Average rider rating'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Vehicle'}</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {vehicleInfo[driver.vehicle_type].name}
              </div>
              <p className="text-xs text-muted-foreground">
                {driver.vehicle_number}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">
            {isOnline ? 'Available Rides' : 'Go online to see rides'}
          </h2>
          {isOnline && (
            <Button variant="outline" size="sm" onClick={loadRides}>
              <RefreshCw className="mr-2 h-4 w-4" />
              {'Refresh'}
            </Button>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {isOnline && rides.length === 0 && (
          <div className="rounded-lg border border-dashed p-12 text-center">
            <Car className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">{'No rides available'}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {'New ride requests will appear here'}
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rides.map((ride) => (
            <Card key={ride.id} className="overflow-hidden">
              <CardHeader className="bg-muted/50">
                <div className="flex items-center justify-between">
                  <Badge>{formatCurrency(ride.fare || 0)}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {formatDistance(ride.distance || 0)}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <Navigation className="mt-1 h-4 w-4 flex-shrink-0 text-green-600" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{'Pickup'}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {ride.pickup_address}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-1 h-4 w-4 flex-shrink-0 text-red-600" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{'Drop'}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {ride.drop_address}
                      </p>
                    </div>
                  </div>
                </div>
                <Button
                  className="mt-4 w-full"
                  onClick={() => handleAcceptRide(ride.id)}
                  disabled={isLoading}
                >
                  {'Accept Ride'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}
