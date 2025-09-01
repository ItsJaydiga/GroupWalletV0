'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import { Plus, Users, DollarSign, ArrowRight, Activity } from 'lucide-react'
import type { Database } from '@/lib/supabase'

type Group = Database['public']['Tables']['groups']['Row'] & {
  group_members: { count: number }[]
}

export default function DashboardPage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }

    const fetchGroups = async () => {
      try {
        const { data, error } = await supabase
          .from('groups')
          .select(`
            *,
            group_members!inner(count)
          `)
          .eq('group_members.user_id', user?.id)

        if (error) {
          console.error('Error fetching groups:', error)
        } else {
          setGroups(data || [])
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    getUser().then(() => {
      if (user) {
        fetchGroups()
      }
    })
  }, [supabase, user?.id])

  const totalBalance = groups.reduce((sum, group) => sum + Number(group.balance), 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8 p-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-3xl shadow-xl border border-blue-200/20 p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-3">
              Welcome back, {user?.user_metadata?.full_name || 'there'}! 👋
            </h1>
            <p className="text-blue-100 text-lg leading-relaxed">
              Manage your group wallets and track shared expenses with ease
            </p>
          </div>
          <div className="hidden md:block">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <div className="text-2xl font-bold">{formatCurrency(totalBalance)}</div>
              <div className="text-blue-100 text-sm">Total Portfolio</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center">
            <div className="bg-gradient-to-br from-blue-100 to-indigo-100 p-3 rounded-2xl">
              <Users className="h-7 w-7 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600 mb-1">Total Groups</p>
              <p className="text-3xl font-bold text-slate-900">{groups.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center">
            <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-3 rounded-2xl">
              <DollarSign className="h-7 w-7 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600 mb-1">Total Balance</p>
              <p className="text-3xl font-bold text-slate-900">
                {formatCurrency(totalBalance)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center">
            <div className="bg-gradient-to-br from-purple-100 to-violet-100 p-3 rounded-2xl">
              <Activity className="h-7 w-7 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600 mb-1">Quick Action</p>
              <Link
                href="/dashboard/groups/new"
                className="text-purple-600 hover:text-purple-700 font-semibold transition-colors text-lg"
              >
                Create Group
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Groups Section */}
      <div className="bg-white rounded-3xl shadow-lg border border-slate-100">
        <div className="px-8 py-6 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Your Groups</h2>
              <p className="text-slate-600 mt-1">Manage and monitor your group wallets</p>
            </div>
            <Link
              href="/dashboard/groups/new"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <Plus className="h-4 w-4" />
              New Group
            </Link>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {groups.length === 0 ? (
            <div className="px-8 py-16 text-center">
              <div className="bg-gradient-to-br from-slate-100 to-slate-200 p-4 rounded-2xl inline-block mb-4">
                <Users className="h-12 w-12 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No groups yet</h3>
              <p className="text-slate-600 mb-6 max-w-md mx-auto">
                Get started by creating your first group wallet to manage shared expenses
              </p>
              <Link
                href="/dashboard/groups/new"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 inline-flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-105"
              >
                <Plus className="h-4 w-4" />
                Create Your First Group
              </Link>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.id} className="px-8 py-6 hover:bg-slate-50 transition-all duration-200 group">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <Link href={`/dashboard/groups/${group.id}`}>
                        <h3 className="text-xl font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {group.name}
                        </h3>
                      </Link>
                      <span className="ml-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                        {group.status}
                      </span>
                    </div>
                    {group.description && (
                      <p className="text-slate-600 mb-3">{group.description}</p>
                    )}
                    <div className="flex items-center text-slate-500">
                      <Users className="h-4 w-4 mr-2" />
                      <span className="text-sm font-medium">{group.group_members[0]?.count || 0} members</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {formatCurrency(Number(group.balance))}
                      </p>
                      <p className="text-sm text-slate-500">Balance</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          window.location.href = `/dashboard/groups/${group.id}?fund=true`
                        }}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-2 shadow-md hover:shadow-lg"
                      >
                        <Plus className="h-4 w-4" />
                        Fund
                      </button>
                      <Link href={`/dashboard/groups/${group.id}`}>
                        <div className="bg-slate-100 group-hover:bg-blue-100 p-2 rounded-xl transition-colors">
                          <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
