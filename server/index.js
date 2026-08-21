import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { db } from './db.js';
import { createRazorpayOrder, verifyRazorpaySignature, getRazorpayInstance } from './razorpay.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// 1. Get Leaderboard, Activity Feed, Stats
app.get('/api/leaderboard', (req, res) => {
  try {
    const leaderboard = db.getLeaderboard();
    const activities = db.getActivities();
    const stats = db.getStats();
    
    const activeTakeover = leaderboard.find(p => p.isTakeover) || null;

    res.json({
      success: true,
      leaderboard,
      activities,
      stats,
      activeTakeover,
      serverTime: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Create Payment Order (USD to INR conversion under the hood for Razorpay)
app.post('/api/create-order', async (req, res) => {
  try {
    const { name, tagline, url, logo, category, owner, bidAmountUsd, isTakeover, targetRank } = req.body;

    if (!url || !name || !bidAmountUsd || bidAmountUsd < 2) {
      return res.status(400).json({
        success: false,
        error: "Project Name, Valid URL, and minimum bid of $2 are required."
      });
    }

    const currentLeaderboard = db.getLeaderboard();

    if (isTakeover) {
      const topBid = currentLeaderboard.length > 0 ? currentLeaderboard[0].totalBidUsd : 100;
      const minTakeoverAmount = Math.max(topBid * 2, 100);
      if (bidAmountUsd < minTakeoverAmount) {
        return res.status(400).json({
          success: false,
          error: `Takeover requires a minimum bid of $${minTakeoverAmount} (2x current top bid).`
        });
      }
    }

    // Convert USD to INR (approx 1 USD = 83 INR) for Razorpay backend processing
    const amountInInr = Math.round(bidAmountUsd * 83);
    const receipt = `rcpt_${Date.now().toString().slice(-8)}`;
    const notes = {
      name,
      url,
      tagline,
      logo,
      category,
      owner: owner || "@anonymous",
      isTakeover: !!isTakeover,
      targetRank: targetRank || null,
      bidAmountUsd
    };

    const order = await createRazorpayOrder(amountInInr, receipt, notes);
    
    db.saveOrder(order.id, {
      ...notes,
      amountUsd: bidAmountUsd,
      orderId: order.id,
      createdAt: new Date().toISOString()
    });

    const { keyId } = getRazorpayInstance();

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount, // in paise
      currency: "INR",
      keyId,
      isSimulated: !!order.isSimulated,
      notes
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Verify Payment Signature & Update Leaderboard
app.post('/api/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, projectData } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({ success: false, error: "Missing order ID or payment ID." });
    }

    const isValid = verifyRazorpaySignature({
      order_id: razorpay_order_id,
      payment_id: razorpay_payment_id,
      signature: razorpay_signature
    });

    if (!isValid) {
      return res.status(400).json({ success: false, error: "Invalid payment signature verification." });
    }

    const savedOrder = db.getOrder(razorpay_order_id);
    const bidInfo = savedOrder || projectData;

    if (!bidInfo) {
      return res.status(404).json({ success: false, error: "Order details not found." });
    }

    const result = db.addOrUpdateBid({
      name: bidInfo.name,
      tagline: bidInfo.tagline,
      url: bidInfo.url,
      logo: bidInfo.logo,
      category: bidInfo.category,
      owner: bidInfo.owner,
      bidAmountUsd: Number(bidInfo.amountUsd || projectData?.bidAmountUsd || 5),
      isTakeover: !!bidInfo.isTakeover
    });

    res.json({
      success: true,
      message: "Payment verified successfully!",
      updatedProject: result.project,
      activity: result.activity,
      leaderboard: result.leaderboard
    });
  } catch (err) {
    console.error("Payment verification error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Click tracker endpoint
app.post('/api/click/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.incrementClicks(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. API Config update
app.post('/api/config', (req, res) => {
  try {
    const { keyId, keySecret } = req.body;
    if (keyId) process.env.RAZORPAY_KEY_ID = keyId;
    if (keySecret) process.env.RAZORPAY_KEY_SECRET = keySecret;

    const currentKey = process.env.RAZORPAY_KEY_ID || '';
    const isSimulated = !currentKey || currentKey.includes('sample');

    res.json({
      success: true,
      message: "API credentials updated.",
      keyId: currentKey,
      isSimulated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`CROWN Backend Server running on http://localhost:${PORT}`);
});
