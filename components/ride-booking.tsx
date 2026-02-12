'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { MapMock } from '@/components/map-mock'
import { createRide } from '@/lib/actions/rides'
import {
  calculateDistance,
  calculateFare,
  estimateDuration,
  formatCurrency,
  formatDistance,
  formatDuration,
  vehicleInfo,
} from '@/lib/utils/ride'
import { VehicleType } from '@/lib/types/database'
import { MapPin, Navigation, Car, Loader2, LogOut } from 'lucide-react'
import { signOut } from '@/lib/actions/auth'

export function RideBooking() {
  const router = useRouter()
  const [pickupAddress, setPickupAddress] = useState('')
  const [dropAddress, setDropAddress] = useState('')
  const [pickupCoords, setPickupCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [dropCoords, setDropCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Mock geocoding function
  const geocodeAddress = async (address: string): Promise<{ lat: number; lng: number }> => {
    // Simulate geocoding with random coordinates in a city area
    const baseLat = 12.9716 // Bangalore coordinates as base
    const baseLng = 77.5946
    const offset = Math.random() * 0.1 - 0.05
    return {
      lat: baseLat + offset,
      lng: baseLng + offset,
    }
  }

  const handlePickupChange = async (value: string) => {
    setPickupAddress(value)
    if (value.length > 3) {
      const coords = await geocodeAddress(value)
      setPickupCoords(coords)
    }
  }

  const handleDropChange = async (value: string) => {
    setDropAddress(value)
    if (value.length > 3) {
      const coords = await geocodeAddress(value)
      setDropCoords(coords)
    }
  }

  const handleUseCurrentLocation = async () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setPickupCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
          setPickupAddress('Current Location')
        },
        (error) => {
          console.error('[v0] Geolocation error:', error)
          setError('Unable to get your location. Please enter manually.')
        }
      )
    } else {
      setError('Geolocation is not supported by your browser')
    }
  }

  const distance =
    pickupCoords && dropCoords
      ? calculateDistance(pickupCoords.lat, pickupCoords.lng, dropCoords.lat, dropCoords.lng)
      : 0

  const duration = distance > 0 ? estimateDuration(distance) : 0

  const handleBookRide = async () => {
    if (!pickupCoords || !dropCoords || !selectedVehicle) {
      setError('Please fill in all details')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const fare = calculateFare(distance, selectedVehicle)
      
      await createRide({
        pickupLat: pickupCoords.lat,
        pickupLng: pickupCoords.lng,
        pickupAddress,
        dropLat: dropCoords.lat,
        dropLng: dropCoords.lng,
        dropAddress,
        vehicleType: selectedVehicle,
        distance,
        duration,
        fare,
      })

      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to book ride')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <div className="flex min-h-screen">
      {/* Left side - Form */}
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
          <h1 className="text-2xl font-bold">{'Book a Ride'}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {'Enter your pickup and drop locations'}
          </p>

          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pickup">{'Pickup Location'}</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Navigation className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-600" />
                  <Input
                    id="pickup"
                    placeholder="Enter pickup address"
                    value={pickupAddress}
                    onChange={(e) => handlePickupChange(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleUseCurrentLocation}
                  title="Use current location"
                >
                  <Navigation className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="drop">{'Drop Location'}</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-600" />
                <Input
                  id="drop"
                  placeholder="Enter drop address"
                  value={dropAddress}
                  onChange={(e) => handleDropChange(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {distance > 0 && (
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{'Distance'}</span>
                    <span className="font-medium">{formatDistance(distance)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{'Est. Time'}</span>
                    <span className="font-medium">{formatDuration(duration)}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {distance > 0 && (
              <div className="space-y-3">
                <Label>{'Choose Vehicle Type'}</Label>
                <div className="grid gap-3">
                  {(Object.keys(vehicleInfo) as VehicleType[]).map((type) => {
                    const info = vehicleInfo[type]
                    const fare = calculateFare(distance, type)
                    const isSelected = selectedVehicle === type

                    return (
                      <Card
                        key={type}
                        className={`cursor-pointer transition-all ${
                          isSelected
                            ? 'border-primary bg-primary/5'
                            : 'hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedVehicle(type)}
                      >
                        <CardContent className="flex items-center justify-between p-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <Car className="h-5 w-5" />
                              <span className="font-semibold">{info.name}</span>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {info.capacity} • {info.description}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold">{formatCurrency(fare)}</div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={handleBookRide}
              disabled={!selectedVehicle || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {'Booking...'}
                </>
              ) : (
                'Book Ride'
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Right side - Map */}
      <div className="hidden flex-1 lg:block">
        <MapMock
          pickupLat={pickupCoords?.lat}
          pickupLng={pickupCoords?.lng}
          dropLat={dropCoords?.lat}
          dropLng={dropCoords?.lng}
          pickupAddress={pickupAddress}
          dropAddress={dropAddress}
          showRoute={!!pickupCoords && !!dropCoords}
        />
      </div>
    </div>
  )
}
