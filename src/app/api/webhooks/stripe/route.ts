import { NextRequest, NextResponse } from 'next/server'
import { getStripeServer } from '@/lib/stripe'
import { formatAmountFromStripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe signature' },
      { status: 400 }
    )
  }

  let event

  try {
    const stripe = getStripeServer()
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    )
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object
        
        console.log('Processing successful payment:', {
          paymentIntentId: paymentIntent.id,
          amount: paymentIntent.amount,
          metadata: paymentIntent.metadata
        })
        
        // Extract metadata
        const { groupId, userId, description } = paymentIntent.metadata
        const amount = formatAmountFromStripe(paymentIntent.amount)

        if (groupId && userId && description) {
          const supabase = createClient()
          
          // Create transaction record
          const { error: transactionError } = await supabase
            .from('transactions')
            .insert({
              group_id: groupId,
              user_id: userId,
              type: 'deposit',
              amount,
              description,
              stripe_payment_intent_id: paymentIntent.id,
            })

          if (transactionError) {
            console.error('Error creating transaction:', transactionError)
            return NextResponse.json(
              { error: 'Failed to create transaction' },
              { status: 500 }
            )
          }

          // Update group balance using atomic increment to avoid race conditions
          const { error: balanceError } = await supabase
            .rpc('increment_group_balance', {
              group_id: groupId,
              amount_to_add: amount
            })

          if (balanceError) {
            console.error('Error updating group balance:', balanceError)
            // Fallback to manual update if RPC fails
            const { data: currentGroup, error: fetchError } = await supabase
              .from('groups')
              .select('balance')
              .eq('id', groupId)
              .single()
            
            if (fetchError) {
              console.error('Error fetching current balance:', fetchError)
              return NextResponse.json(
                { error: 'Failed to fetch current balance' },
                { status: 500 }
              )
            }
            
            const newBalance = Number(currentGroup.balance) + amount
            const { error: fallbackError } = await supabase
              .from('groups')
              .update({
                balance: newBalance,
                updated_at: new Date().toISOString(),
              })
              .eq('id', groupId)

            if (fallbackError) {
              console.error('Error updating group balance (fallback):', fallbackError)
              return NextResponse.json(
                { error: 'Failed to update group balance' },
                { status: 500 }
              )
            }
          }
        }
        break

      case 'payment_intent.payment_failed':
        console.log('Payment failed:', event.data.object.id)
        break

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Error processing webhook:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
