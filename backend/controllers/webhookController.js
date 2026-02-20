import { supabase } from '../config/supabase.js';
import { stripe } from '../config/stripe.js';

export const handleStripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        const merchantId = paymentIntent.metadata.merchant_id;
        const amountBrut = paymentIntent.amount / 100;

        const { error } = await supabase
            .from('transactions')
            .insert([{
                merchant_id: merchantId,
                stripe_intent_id: paymentIntent.id,
                amount_brut: amountBrut,
                stripe_fees: 2.9,
                platform_fees: 2.0,
                amount_net: amountBrut - 4.9,
                status: 'COMPLETED'
            }]);

        if (error) console.error("Erreur DB Webhook:", error.message);
        else console.log("✅ Solde mis à jour via Webhook !");
    }
    res.json({ received: true });
};