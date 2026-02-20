import { supabase } from '../config/supabase.js';
import { stripe } from '../config/stripe.js';
import { getMerchantBalance } from '../utils/finance.js';

// --- CRÉER UNE INTENTION DE PAIEMENT ---
// Le middleware auth.js a déjà validé la clé et rempli req.merchant
export const createCheckout = async (req, res) => {
    const { amount, currency } = req.body;
    const merchant = req.merchant; 

    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Stripe utilise les centimes
            currency: currency || 'eur',
            metadata: { 
                merchant_id: merchant.id 
            }
        });

        res.json({ 
            clientSecret: paymentIntent.client_secret,
            merchant_name: merchant.business_name 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// --- DEMANDER UN RETRAIT (PAYOUT) ---
export const requestPayout = async (req, res) => {
    const { amount, bank_account_id } = req.body;
    const merchantId = req.merchant.id;

    try {
        // 1. Vérification du solde via l'utilitaire finance.js
        const balance = await getMerchantBalance(merchantId);
        
        if (balance < amount) {
            return res.status(400).json({ 
                error: `Solde insuffisant. Disponible: ${balance}€` 
            });
        }

        // 2. Simulation du taux de change (Wise)
        const exchangeRate = 4950.50; 
        const amountMga = amount * exchangeRate;

        // 3. Enregistrement du Payout dans Supabase
        const { data: payout, error: pError } = await supabase
            .from('payouts')
            .insert([{
                merchant_id: merchantId,
                bank_account_id: bank_account_id,
                amount_requested_eur: amount,
                amount_estimated_mga: amountMga,
                exchange_rate: exchangeRate,
                status: 'PENDING'
            }])
            .select();

        if (pError) throw pError;

        res.json({
            message: "Demande de retrait enregistrée",
            details: { 
                eur: amount, 
                mga: amountMga, 
                status: "PENDING" 
            }
        });

    } catch (err) {
        console.error("Erreur Payout Controller:", err);
        res.status(500).json({ error: err.message });
    }
};