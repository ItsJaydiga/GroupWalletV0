# GroupWallet - Group Expense Management App

A modern web application for managing group expenses, shared wallets, and financial tracking built with Next.js, Supabase, and Stripe.

## 🚀 Features

- **Group Management**: Create and manage multiple groups
- **Shared Wallets**: Fund group wallets with predefined amounts
- **Expense Tracking**: Record and categorize group expenses
- **Real-time Updates**: Instant balance updates and transaction history
- **Secure Payments**: Stripe integration for safe funding
- **User Authentication**: Supabase-powered user management

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Supabase
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Payments**: Stripe
- **Styling**: Tailwind CSS, Lucide Icons

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Stripe account

## 🔧 Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe Configuration
STRIPE_SECRET_KEY=your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd GroupWallet
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local`
   - Fill in your actual API keys

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   - Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Usage

1. **Sign up/Login** with your email
2. **Create a group** or join an existing one
3. **Fund the group wallet** using predefined amounts
4. **Record expenses** and track spending
5. **Monitor balances** and transaction history

## 🔒 Security Features

- Server-side authentication
- Secure API routes
- Environment variable protection
- No hardcoded secrets

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.