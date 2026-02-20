-- 1. ACTIVER L'EXTENSION POUR LES UUID (si pas déjà fait)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CRÉATION DES TYPES ENUM (Les listes de choix fixes)
CREATE TYPE user_status AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'DELETED');
CREATE TYPE transaction_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED');
CREATE TYPE currency_code AS ENUM ('EUR', 'USD', 'MGA');

-- 3. TABLE DES MARCHANDS
CREATE TABLE merchants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    business_name VARCHAR(255) NOT NULL,
    status user_status DEFAULT 'PENDING',
    -- On stocke le hash pour la sécurité, jamais la clé en clair
    api_key_hash TEXT UNIQUE NOT NULL, 
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. TABLE DES COMPTES BANCAIRES (Destinations à Madagascar)
CREATE TABLE bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID REFERENCES merchants(id) ON DELETE CASCADE,
    account_holder_name VARCHAR(255) NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    swift_code VARCHAR(11) NOT NULL,
    account_number VARCHAR(34) NOT NULL,
    city VARCHAR(100) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABLE DES TRANSACTIONS (Entrées via Stripe)
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID REFERENCES merchants(id) ON DELETE RESTRICT,
    stripe_intent_id VARCHAR(255) UNIQUE NOT NULL,
    -- DECIMAL(15,2) pour éviter les erreurs d'arrondi financier
    amount_brut DECIMAL(15,2) NOT NULL CHECK (amount_brut > 0),
    stripe_fees DECIMAL(15,2) NOT NULL DEFAULT 0,
    platform_fees DECIMAL(15,2) NOT NULL DEFAULT 0,
    amount_net DECIMAL(15,2) NOT NULL,
    currency currency_code DEFAULT 'EUR',
    status transaction_status DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. TABLE DES PAYOUTS (Sorties via Wise)
CREATE TABLE payouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID REFERENCES merchants(id) ON DELETE RESTRICT,
    bank_account_id UUID REFERENCES bank_accounts(id),
    wise_transfer_id VARCHAR(255) UNIQUE,
    amount_requested_eur DECIMAL(15,2) NOT NULL CHECK (amount_requested_eur > 0),
    -- Taux de change avec 6 décimales pour la précision Wise
    exchange_rate DECIMAL(15,6), 
    amount_estimated_mga DECIMAL(15,2),
    status transaction_status DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);