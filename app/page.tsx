import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Car, Users, Shield, Clock } from 'lucide-react'

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Car className="h-6 w-6" />
            <span className="text-xl font-bold">{'RideEase'}</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">{'Login'}</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button>{'Sign Up'}</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            {'Your ride, your way'}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg text-muted-foreground sm:text-xl">
            {'Book rides instantly with verified drivers. Safe, reliable, and affordable transportation at your fingertips.'}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/auth/sign-up">
              <Button size="lg" className="w-full sm:w-auto">
                {'Get Started'}
              </Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                {'Drive with Us'}
              </Button>
            </Link>
          </div>
        </section>

        <section className="border-t bg-muted/50 py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-balance text-center text-3xl font-bold tracking-tight sm:text-4xl">
              {'Why choose RideEase?'}
            </h2>
            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Clock className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">{'Quick Booking'}</h3>
                <p className="text-pretty text-sm text-muted-foreground">
                  {'Get a ride in minutes with our instant matching system'}
                </p>
              </div>
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Shield className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">{'Safe & Secure'}</h3>
                <p className="text-pretty text-sm text-muted-foreground">
                  {'All drivers are verified with background checks for your safety'}
                </p>
              </div>
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Car className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">{'Multiple Options'}</h3>
                <p className="text-pretty text-sm text-muted-foreground">
                  {'Choose from auto, mini, sedan, or SUV based on your needs'}
                </p>
              </div>
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold">{'Great Community'}</h3>
                <p className="text-pretty text-sm text-muted-foreground">
                  {'Join thousands of satisfied riders and drivers'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              {'Ready to get started?'}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-lg text-muted-foreground">
              {'Sign up now and get your first ride. Or become a driver and start earning.'}
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/auth/sign-up">
                <Button size="lg" className="w-full sm:w-auto">
                  {'Sign Up Now'}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/50 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          {'© 2026 RideEase. All rights reserved.'}
        </div>
      </footer>
    </div>
  )
}
