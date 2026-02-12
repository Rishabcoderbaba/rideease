'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { createPayment, processPayment } from '@/lib/actions/payment'
import { formatCurrency } from '@/lib/utils/ride'
import { CreditCard, Loader2, CheckCircle2 } from 'lucide-react'

interface PaymentModalProps {
  ride: any
  isOpen: boolean
  onClose: () => void
}

export function PaymentModal({ ride, isOpen, onClose }: PaymentModalProps) {
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success' | 'failed'>('pending')

  const handlePayment = async () => {
    setIsProcessing(true)
    setPaymentStatus('processing')

    try {
      // Create payment record
      const payment = await createPayment(ride.id)

      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Process payment (mock Razorpay)
      const success = await processPayment(payment.id, {
        razorpay_order_id: `order_${Date.now()}`,
        razorpay_payment_id: `pay_${Date.now()}`,
        razorpay_signature: 'mock_signature',
      })

      if (success) {
        setPaymentStatus('success')
        setTimeout(() => {
          router.refresh()
          onClose()
        }, 2000)
      } else {
        setPaymentStatus('failed')
      }
    } catch (error) {
      console.error('[v0] Payment error:', error)
      setPaymentStatus('failed')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        {paymentStatus === 'pending' && (
          <>
            <DialogHeader>
              <DialogTitle>{'Complete Payment'}</DialogTitle>
              <DialogDescription>
                {'Pay for your completed ride'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="rounded-lg bg-muted p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{'Trip Fare'}</span>
                  <span className="text-2xl font-bold">
                    {formatCurrency(ride.fare || 0)}
                  </span>
                </div>
                <div className="mt-4 space-y-2 border-t pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{'Base Fare'}</span>
                    <span>{formatCurrency((ride.fare || 0) * 0.3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{'Distance Charge'}</span>
                    <span>{formatCurrency((ride.fare || 0) * 0.7)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {'Payment Method (Mock)'}
                </p>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePayment}
                  disabled={isProcessing}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  {'Pay with Razorpay (Mock)'}
                </Button>
              </div>
            </div>
          </>
        )}

        {paymentStatus === 'processing' && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg font-medium">{'Processing Payment...'}</p>
            <p className="text-sm text-muted-foreground">{'Please wait'}</p>
          </div>
        )}

        {paymentStatus === 'success' && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <p className="mt-4 text-lg font-medium">{'Payment Successful!'}</p>
            <p className="text-sm text-muted-foreground">{'Thank you for riding with us'}</p>
          </div>
        )}

        {paymentStatus === 'failed' && (
          <div className="space-y-4 py-4">
            <div className="rounded-lg bg-destructive/10 p-4 text-center">
              <p className="font-medium text-destructive">{'Payment Failed'}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {'Please try again'}
              </p>
            </div>
            <Button
              className="w-full"
              onClick={() => setPaymentStatus('pending')}
            >
              {'Try Again'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
