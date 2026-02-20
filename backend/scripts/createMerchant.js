import { createClient } from '@supabase/supabase-js';
import { randomBytes, createHash } from 'crypto';
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function createMerchant(name, email) {
    // 1. Générer une clé API aléatoire
    const apiKey = 'np_test_' + randomBytes(24).toString('hex');
    
    // 2. Créer le Hash de cette clé pour la base de données
    const apiKeyHash = createHash('sha256').update(apiKey).digest('hex');

    // 3. Insérer dans Supabase
    const { data, error } = await supabase
        .from('merchants')
        .insert([
            { 
                business_name: name, 
                email: email, 
                api_key_hash: apiKeyHash,
                status: 'ACTIVE' 
            }
        ])
        .select();

    if (error) {
        console.error('Erreur:', error.message);
    } else {
        console.log('✅ Marchand créé avec succès !');
        console.log('-----------------------------------');
        console.log('NOM DU BUSINESS :', name);
        console.log('VOICI LA CLÉ API (À donner au marchand) :', apiKey);
        console.log('⚠️  Note cette clé, elle ne sera plus jamais affichée !');
        console.log('-----------------------------------');
    }
}

// Test : remplace par tes infos
createMerchant("Ma Boutique Mada", "test@boutique.mg");