'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Loader2, Receipt } from 'lucide-react'

interface ExpenseFormProps {
  groupId: string
  groupName: string
  onExpenseAdded: () => void
}

export default function ExpenseForm({ groupId, groupName, onExpenseAdded }: ExpenseFormProps) {
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [merchantName, setMerchantName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!amount || !description) {
      setError('Please fill in all required fields')
      return
    }

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        throw new Error('Authentication failed')
      }

      // Check if user is a member of the group
      const { data: membership, error: membershipError } = await supabase
        .from('group_members')
        .select('*')
        .eq('group_id', groupId)
        .eq('user_id', user.id)
        .single()

      if (membershipError || !membership) {
        throw new Error('Not a member of this group')
      }

      // Check if group has sufficient balance
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('balance')
        .eq('id', groupId)
        .single()

      if (groupError || !group) {
        throw new Error('Failed to fetch group details')
      }

      if (Number(group.balance) < numAmount) {
        throw new Error('Insufficient group balance')
      }

      // Create expense transaction
      const { error: transactionError } = await supabase
        .from('transactions')
        .insert({
          group_id: groupId,
          user_id: user.id,
          type: 'expense',
          amount: numAmount,
          description,
          merchant_name: merchantName || null,
        })

      if (transactionError) {
        throw new Error('Failed to create expense record')
      }

                // Update group balance
          const { data: currentGroup, error: fetchError } = await supabase
            .from('groups')
            .select('balance')
            .eq('id', groupId)
            .single()
          
          if (fetchError) {
            throw new Error('Failed to fetch current balance')
          }
          
          const newBalance = Number(currentGroup.balance) - numAmount
          const { error: balanceError } = await supabase
            .from('groups')
            .update({
              balance: newBalance,
              updated_at: new Date().toISOString(),
            })
            .eq('id', groupId)

      if (balanceError) {
        throw new Error('Failed to update group balance')
      }

      // Reset form and notify parent
      setAmount('')
      setDescription('')
      setMerchantName('')
      onExpenseAdded()
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Record Expense</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="expense-amount" className="block text-sm font-medium text-gray-700 mb-1">
            Amount ($) *
          </label>
          <input
            type="number"
            id="expense-amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          />
        </div>

        <div>
          <label htmlFor="expense-description" className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <input
            type="text"
            id="expense-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Lunch at restaurant"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            required
          />
        </div>

        <div>
          <label htmlFor="merchant-name" className="block text-sm font-medium text-gray-700 mb-1">
            Merchant Name (Optional)
          </label>
          <input
            type="text"
            id="merchant-name"
            value={merchantName}
            onChange={(e) => setMerchantName(e.target.value)}
            placeholder="e.g., McDonald's"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Recording Expense...
            </>
          ) : (
            <>
              <Receipt className="h-5 w-5 mr-2" />
              Record Expense
            </>
          )}
        </button>
      </form>
    </div>
  )
}
