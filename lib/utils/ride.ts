import { VehicleType } from '@/lib/types/database'

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1)
  const dLon = deg2rad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) *
      Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const d = R * c // Distance in km
  return Math.round(d * 100) / 100
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180)
}

export function calculateFare(
  distance: number,
  vehicleType: VehicleType
): number {
  const baseFare: Record<VehicleType, number> = {
    auto: 30,
    mini: 50,
    sedan: 70,
    suv: 100,
  }

  const perKmRate: Record<VehicleType, number> = {
    auto: 12,
    mini: 15,
    sedan: 18,
    suv: 22,
  }

  const fare = baseFare[vehicleType] + distance * perKmRate[vehicleType]
  return Math.round(fare)
}

export function estimateDuration(distance: number): number {
  // Assume average speed of 30 km/h in city traffic
  const avgSpeed = 30
  const duration = (distance / avgSpeed) * 60 // in minutes
  return Math.round(duration)
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toFixed(0)}`
}

export function formatDistance(distance: number): string {
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`
  }
  return `${distance.toFixed(1)} km`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}h ${mins}m`
}

export const vehicleInfo: Record<
  VehicleType,
  { name: string; capacity: string; description: string }
> = {
  auto: {
    name: 'Auto',
    capacity: '3 seats',
    description: 'Affordable rides for short distances',
  },
  mini: {
    name: 'Mini',
    capacity: '4 seats',
    description: 'Compact and economical',
  },
  sedan: {
    name: 'Sedan',
    capacity: '4 seats',
    description: 'Comfortable rides with AC',
  },
  suv: {
    name: 'SUV',
    capacity: '6 seats',
    description: 'Spacious rides for groups',
  },
}
