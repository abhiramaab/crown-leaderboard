import React, { useState } from 'react';
import { X, Lock, ShieldCheck } from 'lucide-react';
import { soundEngine } from '../utils/audio';

export default function SimulatedRazorpayModal({ orderData, onComplete, onCancel }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = () => {
    setIsProcessing(true);
    soundEngine.playClickSound();

    setTimeout(() => {
      setIsProcessing(false);
      soundEngine.playOutbidSound();
      onComplete({
        razorpay_order_id: orderData.orderId,
        razorpay_payment_id: `pay_sim_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        razorpay_signature: `sig_sim_${Date.now()}`
      });
    }, 1000);
  };

  const amountUsd = orderData.notes?.bidAmountUsd || Math.round(orderData.amountInRupees / 83) || 10;

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-head">
          <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={15} /> Complete Payment
          </div>
          <button onClick={onCancel} className="icon-button" style={{ width: '26px', height: '26px' }}>
            <X size={14} />
          </button>
        </div>

        <div style={{ background: '#0b0c10', padding: '14px', borderRadius: '8px', border: '1px solid var(--panel-border)', margin: '12px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Bidding Total</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>
              ${amountUsd}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>{orderData.notes?.name || 'Project Bid'}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{orderData.notes?.owner}</div>
          </div>
        </div>

        <button
          onClick={handlePay}
          disabled={isProcessing}
          className="btn btn-gold"
          style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: '13px' }}
        >
          {isProcessing ? "Processing..." : `Pay $${amountUsd}`}
        </button>

        <div style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
          <ShieldCheck size={12} color="var(--accent-green)" /> 256-Bit Encrypted Payment
        </div>
      </div>
    </div>
  );
}
