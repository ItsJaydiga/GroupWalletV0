import Link from 'next/link'
import { CreditCard } from 'lucide-react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-light/10 via-white to-teal/5 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center">
          <CreditCard className="h-8 w-8 mr-2 text-teal" />
          <span className="font-bold text-2xl text-navy">GroupWallet</span>
        </Link>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/90 backdrop-blur-sm py-8 px-4 shadow-xl sm:rounded-xl sm:px-10 border border-teal/10">
          {children}
        </div>
      </div>
    </div>
  )
}
