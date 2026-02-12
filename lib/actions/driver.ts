'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { VehicleType, DriverStatus } from '@/lib/types/database'

export async function getDriverProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: driver } = await supabase
    .from('drivers')
    .select('*, profile:profiles(*)')
    .eq('user_id', user.id)
    .single()

  return driver
}

export async function createDriverProfile(data: {
  vehicleType: VehicleType
  vehicleNumber: string
  vehicleModel: string
  vehicleColor: string
  licenseNumber: string
  licenseExpiry: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase.from('drivers').insert({
    user_id: user.id,
    vehicle_type: data.vehicleType,
    vehicle_number: data.vehicleNumber,
    vehicle_model: data.vehicleModel,
    vehicle_color: data.vehicleColor,
    license_number: data.licenseNumber,
    license_expiry: data.licenseExpiry,
    status: 'offline',
    is_approved: false,
  })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/driver')
}

export async function updateDriverStatus(status: DriverStatus) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('drivers')
    .update({ status })
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/driver')
}

export async function updateDriverLocation(lat: number, lng: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('drivers')
    .update({
      current_location: `POINT(${lng} ${lat})`,
    })
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }
}

export async function getAvailableRides() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  // Get driver info first
  const { data: driver } = await supabase
    .from('drivers')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!driver) return []

  // Get available rides matching driver's vehicle type
  const { data: rides } = await supabase
    .from('rides')
    .select(`
      *,
      user:profiles!rides_user_id_fkey(*)
    `)
    .eq('status', 'requested')
    .eq('vehicle_type', driver.vehicle_type)
    .order('created_at', { ascending: true })
    .limit(10)

  return rides || []
}

export async function getDriverActiveRide() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: driver } = await supabase
    .from('drivers')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!driver) return null

  const { data: ride } = await supabase
    .from('rides')
    .select(`
      *,
      user:profiles!rides_user_id_fkey(*)
    `)
    .eq('driver_id', driver.id)
    .in('status', ['accepted', 'arrived', 'started'])
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  return ride
}

export async function getDriverRideHistory() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  const { data: driver } = await supabase
    .from('drivers')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!driver) return []

  const { data: rides } = await supabase
    .from('rides')
    .select(`
      *,
      user:profiles!rides_user_id_fkey(*),
      payment:payments(*)
    `)
    .eq('driver_id', driver.id)
    .in('status', ['completed', 'cancelled'])
    .order('created_at', { ascending: false })
    .limit(50)

  return rides || []
}

export async function acceptRide(rideId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data: driver } = await supabase
    .from('drivers')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!driver) {
    throw new Error('Driver profile not found')
  }

  // Generate OTP
  const otp = Math.floor(1000 + Math.random() * 9000).toString()

  const { error } = await supabase
    .from('rides')
    .update({
      driver_id: driver.id,
      status: 'accepted',
      accepted_at: new Date().toISOString(),
      otp,
    })
    .eq('id', rideId)
    .eq('status', 'requested')

  if (error) {
    throw new Error(error.message)
  }

  // Update driver status
  await supabase
    .from('drivers')
    .update({ status: 'on_ride' })
    .eq('id', driver.id)

  revalidatePath('/driver')
}

export async function updateRideStatus(
  rideId: string,
  status: 'arrived' | 'started' | 'completed'
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const updateData: any = { status }

  if (status === 'started') {
    updateData.started_at = new Date().toISOString()
  } else if (status === 'completed') {
    updateData.completed_at = new Date().toISOString()
  }

  const { error } = await supabase
    .from('rides')
    .update(updateData)
    .eq('id', rideId)

  if (error) {
    throw new Error(error.message)
  }

  // If ride completed, update driver status back to online
  if (status === 'completed') {
    const { data: driver } = await supabase
      .from('drivers')
      .select('id, total_rides')
      .eq('user_id', user.id)
      .single()

    if (driver) {
      await supabase
        .from('drivers')
        .update({
          status: 'online',
          total_rides: (driver.total_rides || 0) + 1,
        })
        .eq('id', driver.id)
    }
  }

  revalidatePath('/driver')
}

export async function verifyOTP(rideId: string, otp: string) {
  const supabase = await createClient()
  
  const { data: ride } = await supabase
    .from('rides')
    .select('otp')
    .eq('id', rideId)
    .single()

  if (!ride || ride.otp !== otp) {
    throw new Error('Invalid OTP')
  }

  return true
}
