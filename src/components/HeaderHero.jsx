import React, { useState, useEffect } from 'react';

export default function HeaderHero({ topProject, leaderboard = [], onQuickBid, onInitiateTakeover }) {
  const topBid = topProject ? topProject.totalBidUsd : 0;
  const targetRank1Total = topBid + 1;

  const [url, setUrl] = useState('');
  const [existingProject, setExistingProject] = useState(null);
  const [bidAmount, setBidAmount] = useState(1);

  // Detect if typed URL is already on the board
  useEffect(() => {
    if (!url.trim()) {
      setExistingProject(null);
      setBidAmount(Math.max(1, targetRank1Total));
      return;
    }

    const cleanInput = url.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '');
    const found = leaderboard.find(p => {
      const cleanPUrl = p.url.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '');
      const cleanPName = p.name.toLowerCase();
      return cleanPUrl === cleanInput || cleanPName === cleanInput || cleanPUrl.startsWith(cleanInput);
    });

    if (found) {
      setExistingProject(found);
      const diff = Math.max(1, targetRank1Total - found.totalBidUsd);
      setBidAmount(diff);
    } else {
      setExistingProject(null);
      setBidAmount(Math.max(1, targetRank1Total));
    }
  }, [url, leaderboard, targetRank1Total]);

  // Dynamic Visitor Counter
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

  const minAllowed = existingProject 
    ? Math.max(1, targetRank1Total - existingProject.totalBidUsd)
    : Math.max(1, targetRank1Total);

  const handleStepDown = () => {
    setBidAmount(prev => Math.max(prev - 1, 1));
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
      name: existingProject ? existingProject.name : parsedName,
      url: url.startsWith('http') ? url : `https://${url}`,
      tagline: existingProject ? existingProject.tagline : "Featured product submission",
      logo: existingProject ? existingProject.logo : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
      category: existingProject ? existingProject.category : "SaaS",
      owner: existingProject ? existingProject.owner : "@builder",
      bidAmountUsd: Number(bidAmount)
    });
  };

  const takeoverPrice = topProject ? Math.max(topProject.totalBidUsd * 2, 50) : 50;

  return (
    <div className="hero-box">
      {/* Brand Header */}
      <a href="#" className="site-brand">
        <div className="brand-logo-text">
          <div className="brand-icon-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 6L7 18H17L20 6L15 12L12 5L9 12L4 6Z" fill="url(#cyanIndigoCrownGrad)" stroke="url(#cyanIndigoCrownGrad)" strokeWidth="1.2" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="cyanIndigoCrownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#818CF8" />
                  <stop offset="100%" stopColor="#C084FC" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span>bidtop<span className="dot" style={{ color: '#38BDF8' }}>.</span></span>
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

      {/* Green Banner: Already listed? You only pay the difference */}
      <div className="difference-banner">
        <strong>Already listed? You only pay the difference.</strong>
        <p style={{ margin: '4px 0 0 0', opacity: 0.9 }}>
          If #1 is at ${topBid} and you've already put in $4, taking the top costs you ${(Math.max(1, topBid + 1 - 4))} — not ${topBid + 1}. Everything you've paid stays on your listing forever.
        </p>
      </div>

      {/* Stepper Display */}
      <div className="claim-title" style={{ marginTop: '20px' }}>
        <span>{existingProject ? `Outbid to #1 for` : `Claim #1 for`}</span>
        <div className="amount-stepper">
          <button type="button" onClick={handleStepDown} className="step-btn">-</button>
          <span>${bidAmount}</span>
          <button type="button" onClick={handleStepUp} className="step-btn">+</button>
        </div>
      </div>

      {/* Dynamic re-bid notice */}
      {existingProject ? (
        <p className="hero-explain" style={{ color: '#38BDF8', fontWeight: 600 }}>
          ✨ Recognized {existingProject.name} (Currently ${existingProject.totalBidUsd} paid)! Paying ${bidAmount} more brings your total to ${existingProject.totalBidUsd + bidAmount} and claims Rank #1.
        </p>
      ) : (
        <p className="hero-explain">
          Your amount decides the rank. Paying less than the #1 price still puts you on the board at whatever place that bid can take.
        </p>
      )}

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
          {existingProject ? `Pay $${bidAmount} Difference` : `Outbid`}
        </button>
      </form>

      <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '16px' }}>
        Already on the list? Enter the same URL or @handle and up your bid to get back to the top.
      </p>

      {/* Takeover Card */}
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
