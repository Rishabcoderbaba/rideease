'use client'

import { MapPin, Navigation } from 'lucide-react'

interface MapMockProps {
  pickupLat?: number
  pickupLng?: number
  dropLat?: number
  dropLng?: number
  pickupAddress?: string
  dropAddress?: string
  showRoute?: boolean
}

export function MapMock({
  pickupLat,
  pickupLng,
  dropLat,
  dropLng,
  pickupAddress,
  dropAddress,
  showRoute = false,
}: MapMockProps) {
  const hasPickup = pickupLat && pickupLng
  const hasDrop = dropLat && dropLng

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-gradient-to-br from-slate-100 to-slate-200">
      {/* Mock map grid */}
      <div className="absolute inset-0 opacity-20">
        <svg className="h-full w-full">
          <defs>
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Mock roads */}
      <svg className="absolute inset-0 h-full w-full opacity-30">
        <path
          d="M 0 150 Q 200 150 300 100 T 600 100"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          d="M 150 0 Q 150 200 200 300 T 200 600"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>

      {/* Route line */}
      {showRoute && hasPickup && hasDrop && (
        <svg className="absolute inset-0 h-full w-full">
          <line
            x1="30%"
            y1="40%"
            x2="70%"
            y2="60%"
            stroke="#3b82f6"
            strokeWidth="4"
            strokeDasharray="10,5"
          />
        </svg>
      )}

      {/* Pickup marker */}
      {hasPickup && (
        <div className="absolute left-[30%] top-[40%] -translate-x-1/2 -translate-y-full">
          <div className="flex flex-col items-center gap-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 shadow-lg">
              <Navigation className="h-5 w-5 text-white" />
            </div>
            {pickupAddress && (
              <div className="rounded bg-white px-2 py-1 text-xs font-medium shadow-md">
                {pickupAddress.split(',')[0]}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Drop marker */}
      {hasDrop && (
        <div className="absolute left-[70%] top-[60%] -translate-x-1/2 -translate-y-full">
          <div className="flex flex-col items-center gap-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500 shadow-lg">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            {dropAddress && (
              <div className="rounded bg-white px-2 py-1 text-xs font-medium shadow-md">
                {dropAddress.split(',')[0]}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Center message */}
      {!hasPickup && !hasDrop && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-lg bg-white/90 px-4 py-2 text-sm text-muted-foreground shadow-md">
            {'Enter locations to see route'}
          </div>
        </div>
      )}
    </div>
  )
}
