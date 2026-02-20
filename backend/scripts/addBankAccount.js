const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function addBank(merchantEmail, bankName, accountHolder, swift, accountNumber) {
    // 1. On récupère l'ID du marchand via son email
    const { data: merchant } = await supabase
        .from('merchants')
        .select('id')
        .eq('email', merchantEmail)
        .single();

    if (!merchant) {
        console.error("Marchand non trouvé");
        return;
    }

    // 2. On insère le compte bancaire
    const { data, error } = await supabase
        .from('bank_accounts')
        .insert([
            {
                merchant_id: merchant.id,
                bank_name: bankName,
                account_holder_name: accountHolder,
                swift_code: swift,
                account_number: accountNumber,
                city: "Antananarivo",
                is_primary: true
            }
        ])
        .select();

    if (error) {
        console.error('Erreur:', error.message);
    } else {
        console.log('✅ Compte bancaire ajouté !');
        console.log('ID du compte (à utiliser pour le retrait) :', data[0].id);
    }
}

// Test avec des données fictives (mais au format réel)
// Remplace l'email par celui de ton marchand de test
addBank(
    "test@boutique.mg", 
    "BNI Madagascar", 
    "RAKOTO Jean", 
    "BNIMMGMA", // Code SWIFT réel de la BNI
    "00005000010123456789012" // Format RIB malgache (23 chiffres)
);