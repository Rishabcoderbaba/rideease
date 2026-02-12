'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getAllRides() {
  const supabase = await createClient()
  
  const { data: rides } = await supabase
    .from('rides')
    .select(`
      *,
      user:profiles!rides_user_id_fkey(*),
      driver:drivers(
        *,
        profile:profiles(*)
      ),
      payment:payments(*)
    `)
    .order('created_at', { ascending: false })
    .limit(100)

  return rides || []
}

export async function getAllDrivers() {
  const supabase = await createClient()
  
  const { data: drivers } = await supabase
    .from('drivers')
    .select(`
      *,
      profile:profiles(*)
    `)
    .order('created_at', { ascending: false })

  return drivers || []
}

export async function getAllUsers() {
  const supabase = await createClient()
  
  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'user')
    .order('created_at', { ascending: false })

  return users || []
}

export async function approveDriver(driverId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('drivers')
    .update({ is_approved: true })
    .eq('id', driverId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin')
}

export async function rejectDriver(driverId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('drivers')
    .update({ is_approved: false, status: 'inactive' })
    .eq('id', driverId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/admin')
}

export async function getAnalytics() {
  const supabase = await createClient()

  // Total rides
  const { count: totalRides } = await supabase
    .from('rides')
    .select('*', { count: 'exact', head: true })

  // Completed rides
  const { count: completedRides } = await supabase
    .from('rides')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'completed')

  // Active rides
  const { count: activeRides } = await supabase
    .from('rides')
    .select('*', { count: 'exact', head: true })
    .in('status', ['requested', 'accepted', 'arrived', 'started'])

  // Total drivers
  const { count: totalDrivers } = await supabase
    .from('drivers')
    .select('*', { count: 'exact', head: true })

  // Online drivers
  const { count: onlineDrivers } = await supabase
    .from('drivers')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'online')

  // Total users
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'user')

  // Total revenue
  const { data: payments } = await supabase
    .from('payments')
    .select('amount')
    .eq('status', 'completed')

  const totalRevenue = payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0

  // Today's rides
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { count: todayRides } = await supabase
    .from('rides')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', today.toISOString())

  return {
    totalRides: totalRides || 0,
    completedRides: completedRides || 0,
    activeRides: activeRides || 0,
    totalDrivers: totalDrivers || 0,
    onlineDrivers: onlineDrivers || 0,
    totalUsers: totalUsers || 0,
    totalRevenue,
    todayRides: todayRides || 0,
  }
}
