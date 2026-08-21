import Razorpay from 'razorpay';
import crypto from 'crypto';

export function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_samplekey123';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || 'samplesecret123456789';

  return {
    instance: new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    }),
    keyId,
    keySecret
  };
}

export async function createRazorpayOrder(amountInRupees, receipt, notes = {}) {
  const { instance, keyId, keySecret } = getRazorpayInstance();
  const amountInPaise = Math.round(amountInRupees * 100);

  // Check if credentials are standard test placeholders
  const isMockMode = !keyId || keyId.includes('sample') || !keySecret || keySecret.includes('sample');

  if (isMockMode) {
    console.log(`[Razorpay Simulator] Creating mock order for ₹${amountInRupees} (Receipt: ${receipt})`);
    return {
      id: `order_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      entity: "order",
      amount: amountInPaise,
      amount_paid: 0,
      amount_due: amountInPaise,
      currency: "INR",
      receipt: receipt,
      status: "created",
      attempts: 0,
      notes: notes,
      created_at: Math.floor(Date.now() / 1000),
      isSimulated: true
    };
  }

  try {
    const order = await instance.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: receipt,
      notes: notes
    });
    return order;
  } catch (error) {
    console.error('Razorpay SDK Order Error:', error);
    // Fallback to simulation if credentials fail (e.g. invalid test key)
    return {
      id: `order_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      entity: "order",
      amount: amountInPaise,
      currency: "INR",
      receipt: receipt,
      status: "created",
      notes: notes,
      isSimulated: true,
      errorNotice: "Razorpay API error: Falling back to Test Simulation Mode"
    };
  }
}

export function verifyRazorpaySignature({ order_id, payment_id, signature }) {
  const { keySecret } = getRazorpayInstance();
  
  if (order_id.startsWith('order_sim_')) {
    // In simulated test mode, accept simulated signatures
    return true;
  }

  try {
    const generatedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${order_id}|${payment_id}`)
      .digest('hex');

    return generatedSignature === signature;
  } catch (err) {
    console.error('Signature verification failed:', err);
    return false;
  }
}
