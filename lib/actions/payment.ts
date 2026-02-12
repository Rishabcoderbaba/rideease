'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createPayment(rideId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  // Get ride details
  const { data: ride } = await supabase
    .from('rides')
    .select('*')
    .eq('id', rideId)
    .eq('user_id', user.id)
    .single()

  if (!ride) {
    throw new Error('Ride not found')
  }

  // Create payment record
  const { data: payment, error } = await supabase
    .from('payments')
    .insert({
      ride_id: rideId,
      amount: ride.fare,
      status: 'pending',
      payment_method: 'razorpay',
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return payment
}

export async function processPayment(paymentId: string, paymentData: {
  razorpay_order_id?: string
  razorpay_payment_id?: string
  razorpay_signature?: string
}) {
  const supabase = await createClient()
  
  // Mock payment processing - In production, verify with Razorpay
  const success = Math.random() > 0.1 // 90% success rate for demo
  
  const updateData: any = {
    status: success ? 'completed' : 'failed',
    completed_at: success ? new Date().toISOString() : null,
    failure_reason: success ? null : 'Payment declined',
    ...paymentData,
  }

  const { error } = await supabase
    .from('payments')
    .update(updateData)
    .eq('id', paymentId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/ride')
  return success
}

export async function getPaymentByRide(rideId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data: payment } = await supabase
    .from('payments')
    .select(`
      *,
      ride:rides(*)
    `)
    .eq('ride_id', rideId)
    .single()

  return payment
}

export async function getPaymentHistory() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return []
  }

  const { data: payments } = await supabase
    .from('payments')
    .select(`
      *,
      ride:rides(*)
    `)
    .order('created_at', { ascending: false })
    .limit(50)

  return payments || []
}
