import { supabase } from '../config/supabase.js';

export async function getMerchantBalance(merchantId) {
    const { data: transactions } = await supabase
        .from('transactions')
        .select('amount_net, status')
        .eq('merchant_id', merchantId);

    const completedIn = transactions?.filter(t => t.status === 'COMPLETED') || [];
    const totalIn = completedIn.reduce((acc, curr) => acc + Number(curr.amount_net), 0) || 0;

    const { data: payouts } = await supabase
        .from('payouts')
        .select('amount_requested_eur, status')
        .eq('merchant_id', merchantId);

    const activeOut = payouts?.filter(p => ['COMPLETED', 'PENDING'].includes(p.status)) || [];
    const totalOut = activeOut.reduce((acc, curr) => acc + Number(curr.amount_requested_eur), 0) || 0;

    return totalIn - totalOut;
}