import Link from 'next/link'
import { ArrowRight, Users, CreditCard, Shield, Zap, Star } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b border-slate-200/50 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <Link className="flex items-center justify-center" href="/">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl mr-3">
            <CreditCard className="h-6 w-6 text-white" />
          </div>
          <span className="font-bold text-2xl bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            GroupWallet
          </span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors duration-200" href="/auth/login">
            Login
          </Link>
          <Link 
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105"
            href="/auth/signup"
          >
            Get Started
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="w-full py-16 md:py-24 lg:py-32 xl:py-40">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="flex flex-col items-center space-y-8 text-center">
            <div className="space-y-6 max-w-4xl">
              <div className="inline-flex items-center px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-sm font-medium text-blue-700 mb-4">
                <Star className="h-4 w-4 mr-2" />
                Trusted by 10,000+ groups worldwide
              </div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                <span className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent">
                  Pool Money First,
                </span>
                <br />
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                  Spend Together Seamlessly
                </span>
              </h1>
              <p className="mx-auto max-w-3xl text-slate-600 md:text-xl text-lg leading-relaxed">
                GroupWallet flips the model: No more post-activity payment coordination. 
                Fund your group activities upfront and spend together with complete transparency.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <Link
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-200 inline-flex items-center gap-3 shadow-xl hover:shadow-2xl hover:scale-105"
                href="/auth/signup"
              >
                Start Your First Group
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                className="border-2 border-slate-300 text-slate-700 hover:border-blue-300 hover:text-blue-700 px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-200 hover:scale-105"
                href="#features"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-16 md:py-24 lg:py-32 bg-white/50">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl text-slate-900 mb-6">
              How GroupWallet Works
            </h2>
            <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
              Eliminate payment coordination headaches with our pre-funded group spending approach
            </p>
          </div>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 border border-slate-100 hover:border-blue-200 hover:-translate-y-2">
              <div className="bg-gradient-to-br from-blue-100 to-indigo-100 p-4 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-slate-900">Create Groups</h3>
              <p className="text-slate-600 leading-relaxed">
                Set up separate groups for vacations, dinners, roommates, or any shared activity
              </p>
            </div>
            
            <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 border border-slate-100 hover:border-green-200 hover:-translate-y-2">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-4 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <CreditCard className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-slate-900">Pool Money</h3>
              <p className="text-slate-600 leading-relaxed">
                Members deposit money before activities begin via secure Stripe integration
              </p>
            </div>
            
            <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 border border-slate-100 hover:border-orange-200 hover:-translate-y-2">
              <div className="bg-gradient-to-br from-orange-100 to-amber-100 p-4 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <Zap className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-slate-900">Spend Together</h3>
              <p className="text-slate-600 leading-relaxed">
                Any member can pay anywhere using the shared group balance with real-time updates
              </p>
            </div>
            
            <div className="group bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 border border-slate-100 hover:border-purple-200 hover:-translate-y-2">
              <div className="bg-gradient-to-br from-purple-100 to-violet-100 p-4 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <Shield className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-slate-900">Auto Reconcile</h3>
              <p className="text-slate-600 leading-relaxed">
                Leftover funds are automatically refunded or transferred - zero manual calculations
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="w-full py-16 md:py-24 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <div className="text-4xl font-bold text-blue-400">10,000+</div>
              <div className="text-slate-300">Active Groups</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-green-400">$2.5M+</div>
              <div className="text-slate-300">Total Transactions</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-purple-400">99.9%</div>
              <div className="text-slate-300">Uptime</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-white/5"></div>
        <div className="container px-4 md:px-6 mx-auto relative">
          <div className="flex flex-col items-center space-y-8 text-center">
            <div className="space-y-6 max-w-3xl">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                Ready to Transform Group Spending?
              </h2>
              <p className="text-blue-100 md:text-xl text-lg leading-relaxed">
                Join thousands of groups who've eliminated payment coordination headaches
              </p>
            </div>
            <Link
              className="bg-white text-blue-600 hover:bg-slate-50 px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-200 inline-flex items-center gap-3 shadow-xl hover:shadow-2xl hover:scale-105"
              href="/auth/signup"
            >
              Create Your First Group
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-12 bg-slate-900 text-white">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl mr-3">
                <CreditCard className="h-5 w-5 text-white" />
              </div>
              <span className="font-semibold text-lg">GroupWallet</span>
            </div>
            <p className="text-sm text-slate-400">
              © 2024 GroupWallet. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}