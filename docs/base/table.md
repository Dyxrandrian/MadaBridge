1. La table merchants (Ton annuaire clients)
C’est la liste de tous les commerçants malgaches qui se sont inscrits sur ton site.

Pourquoi l'ID est un UUID ? C'est un identifiant unique (ex: a1b2c3...). C'est plus pro et sécurisé que de dire "Client numéro 1".

api_key_hash : C'est le mot de passe du site web du marchand. Quand son site (ex: une boutique de vêtements) appelle ton serveur pour un paiement, il doit envoyer une clé. Toi, tu vérifies dans cette table si la clé est correcte.

status : Tu peux bloquer un marchand instantanément en passant son statut à SUSPENDED s'il fait des choses louches.

2. La table bank_accounts (Le carnet d'adresses bancaires)
Un marchand peut avoir plusieurs banques (un compte BNI et un compte BOA).

Le lien (merchant_id) : Cette colonne pointe vers la table merchants. Elle dit : "Ce compte appartient à tel marchand".

swift_code : C'est l'adresse internationale de la banque. Indispensable pour que Wise sache où envoyer l'argent à Madagascar.

is_primary : Si le marchand a 3 banques, cela indique celle qu'il utilise par défaut pour recevoir ses sous.

3. La table transactions (Ton coffre-fort entrant - Stripe)
C'est ici que tu notes chaque vente faite par les marchands. C'est l'argent qui arrive.

stripe_intent_id : C'est la preuve de Stripe. Si un jour tu as un litige, tu prends ce numéro et tu vérifies chez Stripe.

Les 3 montants (Brut, Stripe Fees, Platform Fees, Net) :

Brut : Ce que le touriste/client a payé (ex: 100€).

Stripe Fees : Ce que Stripe t'a facturé (ex: 3€).

Platform Fees : C'est ton gain ! (ex: 2€).

Net : Ce que tu dois réellement au marchand (95€).

Calcul du solde : Le solde d'un marchand, c'est simplement la somme de tous ses amount_net.

4. La table payouts (Le journal des sorties - Wise)
C'est ici que tu notes quand un marchand demande à récupérer son argent. C'est l'argent qui part vers Mada.

amount_requested_eur : Le marchand dit "Je veux retirer 100€ de mon solde".

exchange_rate : C'est le taux de change au moment précis du virement (ex: 1€ = 5000 Ar). C'est crucial car l'Euro bouge tout le temps.

amount_estimated_mga : Ce que le marchand va recevoir sur son compte à Mada après la conversion.

wise_transfer_id : La preuve de virement donnée par Wise.