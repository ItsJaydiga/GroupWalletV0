'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { formatCurrency, formatDate } from '@/lib/utils'
import { 
  ArrowLeft, 
  Users, 
  DollarSign, 
  Plus, 
  Send, 
  CreditCard,
  Clock,
  UserPlus,
  Receipt
} from 'lucide-react'
import type { Database } from '@/lib/supabase'
import ExpenseForm from '@/components/ExpenseForm'
import FundingPopup from '@/components/FundingPopup'

type Group = Database['public']['Tables']['groups']['Row']
type GroupMember = Database['public']['Tables']['group_members']['Row'] & {
  profiles: Database['public']['Tables']['profiles']['Row']
}
type Transaction = Database['public']['Tables']['transactions']['Row'] & {
  profiles: Database['public']['Tables']['profiles']['Row']
}

export default function GroupPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [group, setGroup] = useState<Group | null>(null)
  const [members, setMembers] = useState<GroupMember[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [showFundingPopup, setShowFundingPopup] = useState(false)
  const supabase = createClient()

  const groupId = params.id as string

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        setCurrentUser(user)

        if (!user) {
          router.push('/auth/login')
          return
        }

        // Fetch group details
        const { data: groupData, error: groupError } = await supabase
          .from('groups')
          .select('*')
          .eq('id', groupId)
          .single()

        if (groupError) {
          console.error('Error fetching group:', groupError)
          router.push('/dashboard')
          return
        }

        setGroup(groupData)

        // Fetch group members
        const { data: membersData, error: membersError } = await supabase
          .from('group_members')
          .select(`
            *,
            profiles (*)
          `)
          .eq('group_id', groupId)

        if (membersError) {
          console.error('Error fetching members:', membersError)
        } else {
          setMembers(membersData || [])
        }

        // Fetch transactions
        const { data: transactionsData, error: transactionsError } = await supabase
          .from('transactions')
          .select(`
            *,
            profiles (*)
          `)
          .eq('group_id', groupId)
          .order('created_at', { ascending: false })
          .limit(10)

        if (transactionsError) {
          console.error('Error fetching transactions:', transactionsError)
        } else {
          setTransactions(transactionsData || [])
        }

      } catch (error) {
        console.error('Error:', error)
        router.push('/dashboard')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [groupId, router, supabase])

  // Check for payment success
  useEffect(() => {
    if (searchParams.get('payment') === 'success') {
      setShowSuccessMessage(true)
      // Clear the URL parameter
      router.replace(`/dashboard/groups/${groupId}`)
      
      // Reload the page after a short delay to show updated balance
      setTimeout(() => {
        window.location.reload()
      }, 3000)
      
      // Hide success message after 5 seconds
      setTimeout(() => setShowSuccessMessage(false), 5000)
    }
  }, [searchParams, router, groupId])

  // Check for fund parameter to automatically open funding popup
  useEffect(() => {
    if (searchParams.get('fund') === 'true') {
      setShowFundingPopup(true)
      setShowExpenseForm(false)
      // Clear the URL parameter
      router.replace(`/dashboard/groups/${groupId}`)
    }
  }, [searchParams, router, groupId])

  const isOwner = currentUser && members.some(
    member => member.user_id === currentUser.id && member.role === 'owner'
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Group not found</p>
        <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 mt-2 inline-block transition-colors">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800 mb-2 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{group.name}</h1>
          {group.description && (
            <p className="mt-1 text-gray-600">{group.description}</p>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          {isOwner && (
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 shadow-md hover:shadow-lg">
              <UserPlus className="h-4 w-4" />
              Invite Members
            </button>
          )}
          <button 
            onClick={() => {
              setShowExpenseForm(!showExpenseForm)
            }}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 shadow-md hover:shadow-lg"
          >
            <Receipt className="h-4 w-4" />
            {showExpenseForm ? 'Cancel' : 'Record Expense'}
          </button>
          <button 
            onClick={() => {
              setShowFundingPopup(true)
              setShowExpenseForm(false)
            }}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 shadow-md hover:shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Add Funds
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div 
          className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow cursor-pointer hover:bg-gray-50 group"
          onClick={() => {
            setShowFundingPopup(true)
            setShowExpenseForm(false)
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="bg-yellow-100 p-3 rounded-full">
                <DollarSign className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Group Balance</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {formatCurrency(Number(group.balance))}
                </p>
                <p className="text-xs text-gray-500 mt-1">Click to add funds</p>
              </div>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <Plus className="h-5 w-5 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Members</p>
              <p className="text-2xl font-semibold text-gray-900">{members.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-full">
              <CreditCard className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Transactions</p>
              <p className="text-2xl font-semibold text-gray-900">{transactions.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {showSuccessMessage && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <Plus className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">
                Payment successful! Your funds have been added to the group balance.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Funding Popup */}
      <FundingPopup
        isOpen={showFundingPopup}
        onClose={() => setShowFundingPopup(false)}
        groupId={groupId}
        groupName={group.name}
      />



      {/* Expense Form */}
      {showExpenseForm && (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <ExpenseForm 
            groupId={groupId} 
            groupName={group.name} 
            onExpenseAdded={() => {
              setShowExpenseForm(false)
              // Refresh the page data
              window.location.reload()
            }}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Members */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Members</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {members.map((member) => (
              <div key={member.id} className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">
                      {member.profiles?.full_name?.[0] || member.profiles?.email?.[0] || '?'}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">
                      {member.profiles?.full_name || member.profiles?.email}
                    </p>
                    <p className="text-xs text-gray-500">
                      Joined {formatDate(member.joined_at)}
                    </p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  member.role === 'owner' 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {member.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Transactions</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {transactions.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <Clock className="mx-auto h-8 w-8 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">No transactions yet</p>
              </div>
            ) : (
              transactions.map((transaction) => (
                <div key={transaction.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`p-2 rounded-full ${
                        transaction.type === 'deposit' 
                          ? 'bg-yellow-100' 
                          : transaction.type === 'expense'
                          ? 'bg-orange-100'
                          : 'bg-blue-100'
                      }`}>
                        {transaction.type === 'deposit' ? (
                          <Plus className="h-4 w-4 text-yellow-600" />
                        ) : transaction.type === 'expense' ? (
                          <Send className="h-4 w-4 text-orange-600" />
                        ) : (
                          <DollarSign className="h-4 w-4 text-blue-600" />
                        )}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">
                          {transaction.description}
                        </p>
                        <p className="text-xs text-gray-500">
                          by {transaction.profiles?.full_name || transaction.profiles?.email} • {formatDate(transaction.created_at)}
                        </p>
                      </div>
                    </div>
                    <span className={`text-sm font-medium ${
                      transaction.type === 'deposit' 
                        ? 'text-yellow-600' 
                        : transaction.type === 'expense'
                        ? 'text-orange-600'
                        : 'text-blue-600'
                    }`}>
                      {transaction.type === 'deposit' ? '+' : transaction.type === 'expense' ? '-' : ''}
                      {formatCurrency(Number(transaction.amount))}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
