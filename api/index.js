import express from 'express';
import cors from 'cors';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { db } from '../server/db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_SimulatedKey123',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'SimulatedSecret123',
});

// GET /api/leaderboard
app.get('/api/leaderboard', (req, res) => {
  try {
    const leaderboard = db.getLeaderboard();
    const activities = db.getActivities();
    const stats = db.getStats();

    const activeTakeover = leaderboard.find(p => p.isTakeover && p.takeoverExpiresAt && new Date(p.takeoverExpiresAt) > new Date());

    res.json({
      success: true,
      leaderboard,
      activities,
      stats,
      activeTakeover: activeTakeover || null,
      serverTime: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/create-order
app.post('/api/create-order', async (req, res) => {
  try {
    const { amountUsd, isTakeover = false } = req.body;
    const amountInCents = Math.round(amountUsd * 100);

    let receiptId = `rcpt_${Date.now()}`;
    let order;
    
    if (process.env.RAZORPAY_KEY_ID && !process.env.RAZORPAY_KEY_ID.includes('Simulated')) {
      order = await razorpay.orders.create({
        amount: amountInCents,
        currency: 'USD',
        receipt: receiptId,
        notes: { isTakeover: isTakeover.toString() }
      });
    } else {
      order = {
        id: `order_sim_${Date.now()}`,
        amount: amountInCents,
        currency: 'USD',
        status: 'created',
        receipt: receiptId,
        simulated: true
      };
    }

    db.saveOrder(order.id, {
      orderId: order.id,
      amountUsd,
      isTakeover,
      status: 'CREATED',
      createdAt: new Date().toISOString()
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_SimulatedKey123',
      simulated: !!order.simulated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/verify-payment
app.post('/api/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bidDetails } = req.body;

    const savedOrder = db.getOrder(razorpay_order_id);
    if (!savedOrder) {
      return res.status(400).json({ success: false, error: 'Invalid order ID' });
    }

    if (!savedOrder.simulated && process.env.RAZORPAY_KEY_SECRET) {
      const generated_signature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + '|' + razorpay_payment_id)
        .digest('hex');

      if (generated_signature !== razorpay_signature) {
        return res.status(400).json({ success: false, error: 'Payment verification failed: Signature mismatch' });
      }
    }

    const { project, activity, leaderboard } = db.addOrUpdateBid({
      name: bidDetails.name,
      tagline: bidDetails.tagline,
      url: bidDetails.url,
      logo: bidDetails.logo,
      category: bidDetails.category,
      owner: bidDetails.owner,
      bidAmountUsd: Number(bidDetails.bidAmountUsd),
      isTakeover: !!bidDetails.isTakeover
    });

    res.json({
      success: true,
      message: 'Payment verified & bid recorded!',
      project,
      activity,
      leaderboard
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default app;
