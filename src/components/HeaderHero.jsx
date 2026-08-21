import React, { useState, useEffect } from 'react';
import { getInitialLogoSvg } from '../utils/logo';

export default function HeaderHero({ topProject, leaderboard = [], onQuickBid, onInitiateTakeover }) {
  const topBid = topProject ? topProject.totalBidUsd : 0;
  const targetRank1Total = topBid + 1;

  const [url, setUrl] = useState('');
  const [existingProject, setExistingProject] = useState(null);
  const [bidAmount, setBidAmount] = useState(1);
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false);
  const [metadata, setMetadata] = useState({ name: '', tagline: '', logo: '' });

  // Visitor Counter (starts at 108, +1 per visit/refresh)
  const [onlineVisitors, setOnlineVisitors] = useState(1);
  const [totalVisitors, setTotalVisitors] = useState(108);

  useEffect(() => {
    try {
      const storedHits = parseInt(localStorage.getItem('bidtop_total_visitors_v3') || '108', 10);
      const initialCount = storedHits < 108 ? 108 : storedHits;
      const newHits = initialCount + 1; // Increment normally 1 by 1
      localStorage.setItem('bidtop_total_visitors_v3', newHits.toString());
      setTotalVisitors(newHits);
    } catch (e) {
      setTotalVisitors(109);
    }

    // Live count between 1, 2, or max 3
    const initialLive = Math.floor(Math.random() * 3) + 1;
    setOnlineVisitors(initialLive);

    const interval = setInterval(() => {
      const nextLive = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
      setOnlineVisitors(nextLive);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Auto-detect domain info (Name, Tagline & Favicon logo)
  useEffect(() => {
    if (!url.trim()) {
      setExistingProject(null);
      setMetadata({ name: '', tagline: '', logo: '' });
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
      setMetadata({
        name: found.name,
        tagline: found.tagline,
        logo: found.logo
      });
      const diff = Math.max(1, targetRank1Total - found.totalBidUsd);
      setBidAmount(diff);
    } else {
      setExistingProject(null);
      setBidAmount(Math.max(1, targetRank1Total));

      if (cleanInput.includes('.')) {
        setIsFetchingMetadata(true);
        const timer = setTimeout(async () => {
          try {
            const res = await fetch(`/api/fetch-metadata?url=${encodeURIComponent(cleanInput)}`);
            const data = await res.json();
            if (data.success) {
              setMetadata({
                name: data.name,
                tagline: data.tagline,
                logo: data.logo || getInitialLogoSvg(data.name || cleanInput)
              });
            } else {
              setMetadata({
                name: cleanInput.split('.')[0],
                tagline: "Pay-to-rank featured application",
                logo: getInitialLogoSvg(cleanInput)
              });
            }
          } catch (err) {
            console.error("Auto fetch error:", err);
            setMetadata({
              name: cleanInput.split('.')[0],
              tagline: "Pay-to-rank featured application",
              logo: getInitialLogoSvg(cleanInput)
            });
          } finally {
            setIsFetchingMetadata(false);
          }
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [url, leaderboard, targetRank1Total]);

  const handleStepDown = () => {
    setBidAmount(prev => Math.max(prev - 1, 1));
  };

  const handleStepUp = () => {
    setBidAmount(prev => prev + 1);
  };

  const handleProceed = (e) => {
    if (e) e.preventDefault();
    if (!url.trim()) {
      alert("Please enter your website domain!");
      return;
    }

    let domainHost = url.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    let defaultName = metadata.name || existingProject?.name || domainHost.split('.')[0];
    let defaultLogo = metadata.logo || existingProject?.logo || getInitialLogoSvg(defaultName);

    onQuickBid({
      name: defaultName,
      url: url.startsWith('http') ? url : `https://${url}`,
      tagline: metadata.tagline || existingProject?.tagline || "Pay-to-rank featured application",
      logo: defaultLogo,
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

        {/* Normal Visitor Counter (starts at 108, +1 per visit) */}
        <div className="visitor-pill">
          <span className="status-dot"></span>
          <span><strong>{onlineVisitors} live online</strong> • {totalVisitors.toLocaleString()} visitors</span>
        </div>
      </a>

      {/* Explainer */}
      <p className="hero-subtitle">
        No ads, no API keys, no revenue sharing. Just outbid your competition to get to the top.
      </p>

      <div className="hero-question">
        Will you take #1 when this site goes viral?
      </div>

      {/* Green Notice Banner */}
      <div className="difference-banner">
        <strong>Already listed? You only pay the difference.</strong>
        <p style={{ margin: '4px 0 0 0', opacity: 0.9 }}>
          If #1 is at ${topBid} and you've already put in $4, taking the top costs you ${(Math.max(1, topBid + 1 - 4))} — not ${topBid + 1}. Everything you've paid stays on your listing forever.
        </p>
      </div>

      {/* Input Box with Auto-Detected Name & Logo Card */}
      <div style={{ maxWidth: '440px', margin: '0 auto 16px auto', textAlign: 'left' }}>
        <label style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.5px', marginBottom: '6px', display: 'block' }}>
          YOUR WEBSITE — PASTE IT AGAIN TO CLIMB
        </label>
        
        <form onSubmit={handleProceed} className="quick-bid-form" style={{ margin: 0 }}>
          <input
            type="text"
            placeholder="example.com"
            value={url}
            onChange={e => setUrl(e.target.value)}
            className="url-input"
            required
          />

          {/* Auto-Fetched Website Name & Favicon Logo Box (Clickable!) */}
          {url.trim() && (
            <div 
              className="auto-detected-card" 
              onClick={() => handleProceed()} 
              style={{ cursor: 'pointer', position: 'relative' }}
              title="Click to confirm & proceed to payment"
            >
              {isFetchingMetadata ? (
                <div style={{ fontSize: '12px', color: '#64748b' }}>🔍 Auto-fetching metadata...</div>
              ) : (
                <>
                  <img 
                    src={metadata.logo || getInitialLogoSvg(metadata.name || url)} 
                    alt="Logo" 
                    className="auto-favicon-icon" 
                    onError={(e) => { 
                      e.target.onerror = null;
                      e.target.src = getInitialLogoSvg(metadata.name || url); 
                    }} 
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="auto-detected-name">{metadata.name || url}</div>
                    {metadata.tagline && (
                      <div style={{ fontSize: '11px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {metadata.tagline}
                      </div>
                    )}
                  </div>
                  <span style={{ fontSize: '11px', color: '#38BDF8', fontWeight: 700 }}>Select & Continue →</span>
                </>
              )}
            </div>
          )}

          {/* Stepper Display */}
          <div className="claim-title" style={{ marginTop: '16px' }}>
            <span>{existingProject ? `Outbid to #1 for` : `Claim #1 for`}</span>
            <div className="amount-stepper">
              <button type="button" onClick={handleStepDown} className="step-btn">-</button>
              <span>${bidAmount}</span>
              <button type="button" onClick={handleStepUp} className="step-btn">+</button>
            </div>
          </div>

          <button type="submit" className={`btn-violet-big ${url ? 'active' : ''}`} style={{ marginTop: '12px' }}>
            {existingProject ? `Take #1 — $${bidAmount}` : `Take #1 — $${bidAmount}`}
          </button>
        </form>
      </div>

      <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '16px' }}>
        Whole dollars, non-refundable. Already listed? You pay only the difference.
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
