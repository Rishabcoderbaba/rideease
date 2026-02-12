'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  getAllRides,
  getAllDrivers,
  getAllUsers,
  approveDriver,
  rejectDriver,
  getAnalytics,
} from '@/lib/actions/admin'
import { formatCurrency, formatDistance } from '@/lib/utils/ride'
import {
  Car,
  Users,
  TrendingUp,
  Activity,
  LogOut,
  CheckCircle2,
  XCircle,
  Shield,
} from 'lucide-react'
import { signOut } from '@/lib/actions/auth'

export function AdminDashboard() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [rides, setRides] = useState<any[]>([])
  const [drivers, setDrivers] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadData = async () => {
    try {
      const [analyticsData, ridesData, driversData, usersData] = await Promise.all([
        getAnalytics(),
        getAllRides(),
        getAllDrivers(),
        getAllUsers(),
      ])

      setAnalytics(analyticsData)
      setRides(ridesData)
      setDrivers(driversData)
      setUsers(usersData)
    } catch (error) {
      console.error('[v0] Load admin data error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleApprove = async (driverId: string) => {
    try {
      await approveDriver(driverId)
      loadData()
    } catch (error) {
      console.error('[v0] Approve error:', error)
    }
  }

  const handleReject = async (driverId: string) => {
    try {
      await rejectDriver(driverId)
      loadData()
    } catch (error) {
      console.error('[v0] Reject error:', error)
    }
  }

  const handleSignOut = async () => {
    await signOut()
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">{'Loading dashboard...'}</p>
        </div>
      </div>
    )
  }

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
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6" />
            <span className="text-xl font-bold">{'Admin Dashboard'}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={handleSignOut}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-6">
        {/* Analytics Cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Total Rides'}</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalRides || 0}</div>
              <p className="text-xs text-muted-foreground">
                {analytics?.completedRides || 0} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Active Rides'}</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.activeRides || 0}</div>
              <p className="text-xs text-muted-foreground">
                {analytics?.todayRides || 0} today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Total Drivers'}</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalDrivers || 0}</div>
              <p className="text-xs text-muted-foreground">
                {analytics?.onlineDrivers || 0} online
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{'Revenue'}</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(analytics?.totalRevenue || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                {analytics?.totalUsers || 0} users
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="rides" className="space-y-4">
          <TabsList>
            <TabsTrigger value="rides">{'Rides'}</TabsTrigger>
            <TabsTrigger value="drivers">{'Drivers'}</TabsTrigger>
            <TabsTrigger value="users">{'Users'}</TabsTrigger>
          </TabsList>

          <TabsContent value="rides" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{'Recent Rides'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {rides.slice(0, 20).map((ride) => (
                    <div
                      key={ride.id}
                      className="flex flex-col gap-3 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge className={statusColors[ride.status] || ''}>
                            {ride.status}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(ride.created_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-sm">
                          <p className="font-medium">{ride.user?.name || 'User'}</p>
                          <p className="text-muted-foreground">
                            {ride.pickup_address} → {ride.drop_address}
                          </p>
                        </div>
                        {ride.driver && (
                          <p className="text-sm text-muted-foreground">
                            Driver: {ride.driver.profile?.name || 'N/A'}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-bold">{formatCurrency(ride.fare || 0)}</div>
                          <div className="text-xs text-muted-foreground">
                            {formatDistance(ride.distance || 0)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="drivers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{'Driver Management'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {drivers.map((driver) => (
                    <div
                      key={driver.id}
                      className="flex flex-col gap-3 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{driver.profile?.name || 'Driver'}</p>
                          {driver.is_approved ? (
                            <Badge className="bg-green-100 text-green-800">
                              {'Approved'}
                            </Badge>
                          ) : (
                            <Badge className="bg-yellow-100 text-yellow-800">
                              {'Pending'}
                            </Badge>
                          )}
                          <Badge variant="outline">{driver.status}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p>{driver.vehicle_model} • {driver.vehicle_number}</p>
                          <p>{driver.profile?.phone}</p>
                          <p>Rating: {driver.rating?.toFixed(1) || '5.0'} • {driver.total_rides || 0} rides</p>
                        </div>
                      </div>
                      {!driver.is_approved && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApprove(driver.id)}
                          >
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            {'Approve'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReject(driver.id)}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            {'Reject'}
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{'User Management'}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className="flex flex-col gap-2 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {user.email || user.phone}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Joined: {new Date(user.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
