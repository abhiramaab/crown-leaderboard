import React, { useState, useEffect, useCallback } from 'react';
import HeaderHero from './components/HeaderHero';
import Leaderboard from './components/Leaderboard';
import BidModal from './components/BidModal';
import RulesModal from './components/RulesModal';
import SimulatedRazorpayModal from './components/SimulatedRazorpayModal';
import SettingsModal from './components/SettingsModal';
import { triggerRazorpayCheckout } from './utils/razorpay';
import { soundEngine } from './utils/audio';

export default function App() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState({ totalVolumeUsd: 0, totalBids: 0, activeProjects: 0 });
  const [activeTakeover, setActiveTakeover] = useState(null);
  const [isSimulated, setIsSimulated] = useState(true);
  const [keyId, setKeyId] = useState('');

  // UI Modal state
  const [targetProjectForBid, setTargetProjectForBid] = useState(null);
  const [isBidModalOpen, setIsBidModalOpen] = useState(false);
  const [isTakeoverMode, setIsTakeoverMode] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  // Simulated Razorpay Modal
  const [simulatedCheckoutData, setSimulatedCheckoutData] = useState(null);

  // Toast Notice
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      if (data.success) {
        setLeaderboard(data.leaderboard);
        setActivities(data.activities);
        setStats(data.stats);
        setActiveTakeover(data.activeTakeover);
      }
    } catch (err) {
      console.error("Failed to fetch leaderboard:", err);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 5000);
    return () => clearInterval(interval);
  }, [fetchLeaderboard]);

  const handleOpenBidModal = (project = null, takeover = false) => {
    setTargetProjectForBid(project);
    setIsTakeoverMode(takeover);
    setIsBidModalOpen(true);
    soundEngine.playClickSound();
  };

  const handleInitiateTakeover = (takeoverPrice) => {
    const topProject = leaderboard.length > 0 ? leaderboard[0] : null;
    handleOpenBidModal(topProject, true);
  };

  const handleSubmitBid = async (bidPayload) => {
    try {
      setIsBidModalOpen(false);

      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bidPayload)
      });
      const orderRes = await res.json();

      if (!orderRes.success) {
        showToast(orderRes.error || "Order creation failed", "error");
        return;
      }

      setKeyId(orderRes.keyId);
      setIsSimulated(orderRes.isSimulated);

      triggerRazorpayCheckout({
        orderId: orderRes.orderId,
        amountInPaise: orderRes.amount,
        currency: orderRes.currency,
        keyId: orderRes.keyId,
        isSimulated: orderRes.isSimulated,
        notes: orderRes.notes,
        onSuccess: (paymentData) => handleVerifyPayment(paymentData, bidPayload),
        onCancel: () => showToast("Payment cancelled.", "error"),
        onSimulatedModalTrigger: (simData) => setSimulatedCheckoutData(simData)
      });
    } catch (err) {
      console.error("Bid submission error:", err);
      showToast("Error processing payment request.", "error");
    }
  };

  const handleVerifyPayment = async (paymentData, projectData) => {
    try {
      const res = await fetch('/api/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...paymentData,
          bidDetails: projectData
        })
      });

      const verifyRes = await res.json();
      if (verifyRes.success) {
        setSimulatedCheckoutData(null);
        soundEngine.playOutbidSound();

        if (projectData.isTakeover) {
          showToast(`👑 Takeover active! ${projectData.name} holds Rank #1 for 3 hours!`, "success");
        } else {
          showToast(`🎉 Outbid Successful! ${projectData.name} is now Rank #1!`, "success");
        }

        fetchLeaderboard();
      } else {
        showToast(verifyRes.error || "Payment verification failed.", "error");
      }
    } catch (err) {
      console.error("Verification error:", err);
      showToast("Error verifying payment.", "error");
    }
  };

  const handleLinkClick = async (id) => {
    soundEngine.playClickSound();
    try {
      await fetch(`/api/click/${id}`, { method: 'POST' });
    } catch (e) {}
  };

  const handleSaveConfig = async (config) => {
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      const data = await res.json();
      if (data.success) {
        setIsSimulated(data.isSimulated);
        setKeyId(data.keyId);
        showToast("Configuration saved!", "success");
      }
      return data;
    } catch (err) {
      return { success: false };
    }
  };

  const topProject = leaderboard.length > 0 ? leaderboard[0] : null;
  const takeoverPrice = topProject ? Math.max(topProject.totalBidUsd * 2, 50) : 50;

  return (
    <div className="app-wrapper">
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 100,
          background: '#111827',
          color: '#ffffff',
          padding: '10px 16px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: 600,
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
        }}>
          {toast.message}
        </div>
      )}

      {/* Hero Header with Quick Stepper */}
      <HeaderHero
        topProject={topProject}
        leaderboard={leaderboard}
        onQuickBid={(bidPayload) => handleOpenBidModal(bidPayload, false)}
        onInitiateTakeover={handleInitiateTakeover}
      />

      {/* Main Leaderboard */}
      <Leaderboard
        leaderboard={leaderboard}
        onOutbid={(project) => handleOpenBidModal(project, false)}
        onLinkClick={handleLinkClick}
        onOpenRules={() => setIsRulesOpen(true)}
      />

      {/* Rules Modal */}
      {isRulesOpen && (
        <RulesModal onClose={() => setIsRulesOpen(false)} />
      )}

      {/* Outbid / Submit Confirmation Modal */}
      {isBidModalOpen && (
        <BidModal
          targetProject={targetProjectForBid}
          takeoverPrice={takeoverPrice}
          isTakeoverMode={isTakeoverMode}
          onClose={() => setIsBidModalOpen(false)}
          onSubmitBid={handleSubmitBid}
        />
      )}

      {/* Checkout Modal */}
      {simulatedCheckoutData && (
        <SimulatedRazorpayModal
          orderData={simulatedCheckoutData}
          onComplete={(paymentData) => {
            simulatedCheckoutData.onSuccess(paymentData);
          }}
          onCancel={() => {
            if (simulatedCheckoutData.onCancel) simulatedCheckoutData.onCancel();
            setSimulatedCheckoutData(null);
          }}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal
          currentKeyId={keyId}
          onClose={() => setIsSettingsOpen(false)}
          onSaveConfig={handleSaveConfig}
        />
      )}
    </div>
  );
}
