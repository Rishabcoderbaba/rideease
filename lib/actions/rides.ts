'use server'

import { createClient } from '@/lib/supabase/server'
import { VehicleType } from '@/lib/types/database'
import { revalidatePath } from 'next/cache'

export async function createRide(data: {
  pickupLat: number
  pickupLng: number
  pickupAddress: string
  dropLat: number
  dropLng: number
  dropAddress: string
  vehicleType: VehicleType
  distance: number
  duration: number
  fare: number
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data: ride, error } = await supabase
    .from('rides')
    .insert({
      user_id: user.id,
      vehicle_type: data.vehicleType,
      pickup_location: `POINT(${data.pickupLng} ${data.pickupLat})`,
      pickup_address: data.pickupAddress,
      drop_location: `POINT(${data.dropLng} ${data.dropLat})`,
      drop_address: data.dropAddress,
      distance: data.distance,
      duration: data.duration,
      fare: data.fare,
      status: 'requested',
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/ride')
  return ride
}

export async function getRides() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data: rides } = await supabase
    .from('rides')
    .select(`
      *,
      driver:drivers(
        *,
        profile:profiles(*)
      ),
      payment:payments(*)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20)

  return rides || []
}

export async function getCurrentRide() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: ride } = await supabase
    .from('rides')
    .select(`
      *,
      driver:drivers(
        *,
        profile:profiles(*)
      )
    `)
    .eq('user_id', user.id)
    .in('status', ['requested', 'accepted', 'arrived', 'started'])
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  return ride
}

export async function cancelRide(rideId: string, reason: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('rides')
    .update({
      status: 'cancelled',
      cancellation_reason: reason,
      cancelled_by: user.id,
      cancelled_at: new Date().toISOString(),
    })
    .eq('id', rideId)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/ride')
}

export async function rateRide(rideId: string, rating: number, review: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('rides')
    .update({
      rating,
      review,
    })
    .eq('id', rideId)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/ride')
}
