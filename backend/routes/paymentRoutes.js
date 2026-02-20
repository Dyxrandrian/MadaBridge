import express from 'express';
import { createCheckout, requestPayout } from '../controllers/paymentController.js';
import { verifyApiKey } from '../middleware/auth.js';

const router = express.Router();

// Routes protégées par la clé API
router.post('/checkout', verifyApiKey, createCheckout);
router.post('/payout', verifyApiKey, requestPayout);

export default router;