'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createDriverProfile } from '@/lib/actions/driver'
import { VehicleType } from '@/lib/types/database'
import { Loader2, Car } from 'lucide-react'

export function DriverSetup() {
  const router = useRouter()
  const [vehicleType, setVehicleType] = useState<VehicleType>('mini')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')
  const [vehicleColor, setVehicleColor] = useState('')
  const [licenseNumber, setLicenseNumber] = useState('')
  const [licenseExpiry, setLicenseExpiry] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      await createDriverProfile({
        vehicleType,
        vehicleNumber,
        vehicleModel,
        vehicleColor,
        licenseNumber,
        licenseExpiry,
      })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create driver profile')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Car className="h-6 w-6" />
            <CardTitle>{'Complete Your Driver Profile'}</CardTitle>
          </div>
          <CardDescription>
            {'Provide your vehicle and license details to start driving'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="vehicleType">{'Vehicle Type'}</Label>
                <select
                  id="vehicleType"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                  required
                >
                  <option value="auto">{'Auto'}</option>
                  <option value="mini">{'Mini'}</option>
                  <option value="sedan">{'Sedan'}</option>
                  <option value="suv">{'SUV'}</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleNumber">{'Vehicle Number'}</Label>
                <Input
                  id="vehicleNumber"
                  placeholder="KA-01-AB-1234"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleModel">{'Vehicle Model'}</Label>
                <Input
                  id="vehicleModel"
                  placeholder="Honda City"
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleColor">{'Vehicle Color'}</Label>
                <Input
                  id="vehicleColor"
                  placeholder="White"
                  value={vehicleColor}
                  onChange={(e) => setVehicleColor(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="licenseNumber">{'License Number'}</Label>
                <Input
                  id="licenseNumber"
                  placeholder="DL-1234567890123"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="licenseExpiry">{'License Expiry'}</Label>
                <Input
                  id="licenseExpiry"
                  type="date"
                  value={licenseExpiry}
                  onChange={(e) => setLicenseExpiry(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {'Submitting...'}
                </>
              ) : (
                'Submit for Approval'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
