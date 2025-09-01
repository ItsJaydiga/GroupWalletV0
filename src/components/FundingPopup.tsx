'use client'

import { useState } from 'react'
import { X, CreditCard, Euro } from 'lucide-react'

interface FundingPopupProps {
  isOpen: boolean
  onClose: () => void
  groupId: string
  groupName: string
}

const FUNDING_AMOUNTS = [25, 50, 100, 200]

export default function FundingPopup({ isOpen, onClose, groupId, groupName }: FundingPopupProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handlePredefinedAmount = async (amount: number) => {
    try {
      setLoading(true)
      setError('')
      
      // Create payment intent directly
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          amount: amount,
          groupId: groupId,
          description: `Added $${amount} to group funds`
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Payment failed')
      }

      const { clientSecret } = await response.json()
      
      // Redirect to Stripe payment immediately
      if (clientSecret) {
        // Close the popup
        onClose()
        // Redirect to payment page with clientSecret
        window.location.href = `/payment?clientSecret=${clientSecret}&amount=${amount}&groupId=${groupId}`
      }
      
    } catch (error) {
      console.error('Payment error:', error)
      setError(error instanceof Error ? error.message : 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl">
              <CreditCard className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Fund Group</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Group Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-blue-900">
            Adding funds to <span className="font-semibold">{groupName}</span>
          </p>
        </div>

        {/* Amount Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select amount to fund:
          </label>
          <div className="grid grid-cols-2 gap-3">
            {FUNDING_AMOUNTS.map((amount) => (
              <button
                key={amount}
                onClick={() => handlePredefinedAmount(amount)}
                disabled={loading}
                className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                  loading
                    ? 'border-gray-300 bg-gray-100 text-gray-500 cursor-not-allowed'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-25 text-gray-700'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <Euro className="h-5 w-5" />
                  <span className="text-lg font-semibold">{amount}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-sm text-blue-600">Processing payment...</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

