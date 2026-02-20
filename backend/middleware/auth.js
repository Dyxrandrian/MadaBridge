import { createHash } from 'crypto';
import { supabase } from '../config/supabase.js';

export const verifyApiKey = async (req, res, next) => {
    // On récupère la clé soit dans le body (POST), soit dans les headers (GET/POST)
    const apiKey = req.body.merchant_api_key || req.headers['x-api-key'];

    if (!apiKey) {
        return res.status(401).json({ error: "Clé API manquante" });
    }

    try {
        // 1. Hachage de la clé reçue
        const hashedKey = createHash('sha256').update(apiKey).digest('hex');

        // 2. Vérification dans Supabase
        const { data: merchant, error } = await supabase
            .from('merchants')
            .select('id, business_name')
            .eq('api_key_hash', hashedKey)
            .single();

        if (error || !merchant) {
            return res.status(401).json({ error: "Clé API invalide ou marchand introuvable" });
        }

        // 3. ON ATTACHE LE MARCHAND À LA REQUÊTE
        // C'est l'étape magique : les contrôleurs n'auront plus qu'à lire req.merchant
        req.merchant = merchant;

        next(); // On passe à la suite (le contrôleur)
    } catch (err) {
        res.status(500).json({ error: "Erreur lors de l'authentification" });
    }
};