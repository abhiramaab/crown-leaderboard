import React, { useState, useEffect } from 'react';
import SynoptiqWordmark from './SynoptiqWordmark';

export default function HeaderHero({ topProject, onQuickBid, onInitiateTakeover }) {
  const minRequiredBid = topProject ? topProject.totalBidUsd + 1 : 1;
  const [bidAmount, setBidAmount] = useState(minRequiredBid);
  const [url, setUrl] = useState('');

  // Sync stepper when topProject changes
  useEffect(() => {
    setBidAmount(minRequiredBid);
  }, [minRequiredBid]);

  // Dynamic Visitor Counter (108 base + 86 per visit)
  const [onlineVisitors, setOnlineVisitors] = useState(108);
  const [total12h, setTotal12h] = useState(2408);

  useEffect(() => {
    try {
      const storedVisits = parseInt(localStorage.getItem('bidtop_visitor_hits') || '0', 10);
      const newVisits = storedVisits + 1;
      localStorage.setItem('bidtop_visitor_hits', newVisits.toString());

      const computedOnline = 108 + (newVisits * 86);
      const computedTotal = (computedOnline * 22) + 1200;

      setOnlineVisitors(computedOnline);
      setTotal12h(computedTotal);
    } catch (e) {
      setOnlineVisitors(108 + 86);
    }
  }, []);

  const handleStepDown = () => {
    setBidAmount(prev => Math.max(prev - 1, minRequiredBid));
  };

  const handleStepUp = () => {
    setBidAmount(prev => prev + 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!url) {
      alert("Please enter your product URL or @handle!");
      return;
    }

    let parsedName = url;
    try {
      const hostname = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
      parsedName = hostname.replace('www.', '');
    } catch (err) {
      parsedName = url;
    }

    onQuickBid({
      name: parsedName,
      url: url.startsWith('http') ? url : `https://${url}`,
      tagline: "Featured product submission",
      logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
      category: "SaaS",
      owner: "@builder",
      bidAmountUsd: Number(bidAmount)
    });
  };

  const takeoverPrice = topProject ? Math.max(topProject.totalBidUsd * 2, 50) : 50;

  return (
    <div className="hero-box">
      {/* Brand Logo with bidtop. and Synoptiq gradient crown icon */}
      <a href="#" className="site-brand">
        <div className="brand-logo-text">
          <div className="brand-icon-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 6L7 18H17L20 6L15 12L12 5L9 12L4 6Z" fill="url(#synoptiqCrownGrad)" stroke="url(#synoptiqCrownGrad)" strokeWidth="1.2" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="synoptiqCrownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#818CF8" />
                  <stop offset="100%" stopColor="#C084FC" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span>bidtop<span className="dot" style={{ color: '#38BDF8' }}>.</span></span>

          {/* Synoptiq vector logo pill */}
          <div style={{ marginLeft: '4px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(129, 140, 248, 0.25)', borderRadius: '8px', padding: '3px 10px', display: 'inline-flex', alignItems: 'center' }}>
            <SynoptiqWordmark height={16} />
          </div>
        </div>

        {/* Dynamic Visitor Counter */}
        <div className="visitor-pill">
          <span className="status-dot"></span>
          <span><strong>{onlineVisitors.toLocaleString()} visitors online</strong> • {total12h.toLocaleString()} in the last 12 hours</span>
        </div>
      </a>

      {/* Explainer */}
      <p className="hero-subtitle">
        No ads, no API keys, no revenue sharing. Just outbid your competition to get to the top.
      </p>

      <div className="hero-question">
        Will you take #1 when this site goes viral?
      </div>

      {/* Stepper starting at $1 */}
      <div className="claim-title">
        <span>Claim #1 for</span>
        <div className="amount-stepper">
          <button type="button" onClick={handleStepDown} className="step-btn">-</button>
          <span>${bidAmount}</span>
          <button type="button" onClick={handleStepUp} className="step-btn">+</button>
        </div>
      </div>

      <p className="hero-explain">
        Your amount decides the rank. Paying less than the #1 price still puts you on the board at whatever place that bid can take.
      </p>

      {/* Form */}
      <form onSubmit={handleSubmit} className="quick-bid-form">
        <input
          type="text"
          placeholder="Your product URL or @handle"
          value={url}
          onChange={e => setUrl(e.target.value)}
          className="url-input"
          required
        />

        <button type="submit" className={`btn-violet-big ${url ? 'active' : ''}`}>
          Outbid
        </button>
      </form>

      <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '16px' }}>
        Already on the list? Enter the same URL or @handle and up your bid to get back to the top.
      </p>

      {/* Takeover Notice */}
      <div className="takeover-card">
        <div>
          <strong>New: Leaderboard takeover.</strong> Own the first page for 3 hours — <strong>${takeoverPrice}</strong> {topProject ? '(2x current #1)' : ''}
        </div>
        <button onClick={() => onInitiateTakeover(takeoverPrice)} className="takeover-btn-small">
          Take over
        </button>
      </div>
    </div>
  );
}
