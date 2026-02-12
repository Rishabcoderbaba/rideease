export type UserRole = 'user' | 'driver' | 'admin'
export type VehicleType = 'auto' | 'mini' | 'sedan' | 'suv'
export type DriverStatus = 'online' | 'offline' | 'on_ride' | 'inactive'
export type RideStatus = 'requested' | 'accepted' | 'arrived' | 'started' | 'completed' | 'cancelled'
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded'

export interface Profile {
  id: string
  phone: string
  name: string
  email: string | null
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Driver {
  id: string
  user_id: string
  vehicle_type: VehicleType
  vehicle_number: string
  vehicle_model: string | null
  vehicle_color: string | null
  license_number: string
  license_expiry: string | null
  rating: number
  total_rides: number
  status: DriverStatus
  current_location: {
    type: 'Point'
    coordinates: [number, number] // [longitude, latitude]
  } | null
  is_approved: boolean
  created_at: string
  updated_at: string
}

export interface Ride {
  id: string
  user_id: string
  driver_id: string | null
  vehicle_type: VehicleType
  pickup_location: {
    type: 'Point'
    coordinates: [number, number]
  }
  pickup_address: string
  drop_location: {
    type: 'Point'
    coordinates: [number, number]
  }
  drop_address: string
  status: RideStatus
  fare: number | null
  distance: number | null
  duration: number | null
  otp: string | null
  cancellation_reason: string | null
  cancelled_by: string | null
  rating: number | null
  review: string | null
  created_at: string
  accepted_at: string | null
  started_at: string | null
  completed_at: string | null
  cancelled_at: string | null
}

export interface Payment {
  id: string
  ride_id: string
  amount: number
  status: PaymentStatus
  payment_method: string
  razorpay_order_id: string | null
  razorpay_payment_id: string | null
  razorpay_signature: string | null
  failure_reason: string | null
  created_at: string
  completed_at: string | null
}

export interface RideTracking {
  id: string
  ride_id: string
  driver_location: {
    type: 'Point'
    coordinates: [number, number]
  }
  timestamp: string
}

// Extended types with relations
export interface RideWithDetails extends Ride {
  user?: Profile
  driver?: Driver & { profile?: Profile }
  payment?: Payment
}

export interface DriverWithProfile extends Driver {
  profile?: Profile
}
