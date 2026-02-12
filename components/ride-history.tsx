'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDistance } from '@/lib/utils/ride'
import { Car, ArrowLeft, MapPin, Navigation, Calendar } from 'lucide-react'

interface RideHistoryProps {
  rides: any[]
}

export function RideHistory({ rides }: RideHistoryProps) {
  const statusColors = {
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    requested: 'bg-blue-100 text-blue-800',
    accepted: 'bg-yellow-100 text-yellow-800',
    arrived: 'bg-purple-100 text-purple-800',
    started: 'bg-orange-100 text-orange-800',
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="container mx-auto flex h-16 items-center gap-4 px-4">
          <Link href="/ride">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold">{'Ride History'}</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-6">
        {rides.length === 0 ? (
          <div className="rounded-lg border border-dashed p-12 text-center">
            <Car className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">{'No rides yet'}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {'Your ride history will appear here'}
            </p>
            <Link href="/ride">
              <Button className="mt-4">{'Book a Ride'}</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {rides.map((ride) => {
              const date = new Date(ride.created_at)
              return (
                <Card key={ride.id}>
                  <CardContent className="p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1 space-y-4">
                        <div className="flex items-center justify-between">
                          <Badge className={statusColors[ride.status] || ''}>
                            {ride.status}
                          </Badge>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-start gap-2">
                            <Navigation className="mt-1 h-4 w-4 flex-shrink-0 text-green-600" />
                            <div>
                              <p className="text-sm font-medium">{'Pickup'}</p>
                              <p className="text-sm text-muted-foreground">
                                {ride.pickup_address}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin className="mt-1 h-4 w-4 flex-shrink-0 text-red-600" />
                            <div>
                              <p className="text-sm font-medium">{'Drop'}</p>
                              <p className="text-sm text-muted-foreground">
                                {ride.drop_address}
                              </p>
                            </div>
                          </div>
                        </div>

                        {ride.driver && (
                          <div className="flex items-center gap-2 border-t pt-3 text-sm">
                            <span className="text-muted-foreground">{'Driver:'}</span>
                            <span className="font-medium">
                              {ride.driver.profile?.name || 'N/A'}
                            </span>
                            {ride.driver.rating && (
                              <span className="text-muted-foreground">
                                {'⭐'} {ride.driver.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2 text-right sm:w-32">
                        <div>
                          <div className="text-2xl font-bold">
                            {formatCurrency(ride.fare || 0)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatDistance(ride.distance || 0)}
                          </div>
                        </div>
                        {ride.payment && ride.payment.status === 'completed' && (
                          <Badge variant="outline" className="text-green-600">
                            {'Paid'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
