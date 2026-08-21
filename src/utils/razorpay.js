export function triggerRazorpayCheckout({
  orderId,
  amountInPaise,
  currency = 'INR',
  keyId,
  isSimulated = false,
  notes = {},
  onSuccess,
  onCancel,
  onSimulatedModalTrigger
}) {
  const isMockKey = isSimulated || !keyId || keyId.includes('sample') || typeof window.Razorpay === 'undefined';

  if (isMockKey) {
    console.log('[Razorpay Client] Triggering simulated test checkout dialog...');
    if (onSimulatedModalTrigger) {
      onSimulatedModalTrigger({
        orderId,
        amountInRupees: amountInPaise / 100,
        currency,
        notes,
        onSuccess,
        onCancel
      });
    }
    return;
  }

  const options = {
    key: keyId,
    amount: amountInPaise,
    currency: currency,
    name: "OUTBID.LOL",
    description: notes.isTakeover ? "Leaderboard Takeover (3-Hour Rank Lock)" : `Rank Outbid Payment for ${notes.name}`,
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80",
    order_id: orderId,
    prefill: {
      name: notes.owner || "Outbid User",
      email: "bidder@outbid.lol",
      contact: "9999999999"
    },
    notes: notes,
    theme: {
      color: notes.isTakeover ? "#ef4444" : "#10b981"
    },
    handler: function (response) {
      if (onSuccess) {
        onSuccess({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature
        });
      }
    },
    modal: {
      ondismiss: function () {
        if (onCancel) onCancel();
      }
    }
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (response) {
      console.error('Razorpay Payment Failed:', response.error);
      alert(`Payment Failed: ${response.error.description}`);
    });
    rzp.open();
  } catch (err) {
    console.error('Razorpay Checkout initialization error:', err);
    if (onSimulatedModalTrigger) {
      onSimulatedModalTrigger({
        orderId,
        amountInRupees: amountInPaise / 100,
        currency,
        notes,
        onSuccess,
        onCancel
      });
    }
  }
}
