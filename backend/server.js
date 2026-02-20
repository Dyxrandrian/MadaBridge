import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import paymentRoutes from './routes/paymentRoutes.js';
import { handleStripeWebhook } from './controllers/webhookController.js';

const app = express();

// 1. Route Webhook : Doit rester en "raw" pour Stripe
app.post('/api/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

// 2. Middlewares globaux
app.use(cors());
app.use(express.json());

// 3. Branchement des routes
app.use('/api', paymentRoutes);

// Route de santé
app.get('/', (req, res) => res.send('API Madabridge opérationnelle (Mode Modulaire)'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Serveur structuré sur http://localhost:${PORT}`));