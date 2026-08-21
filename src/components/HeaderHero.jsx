import React, { useState, useEffect } from 'react';

export default function HeaderHero({ topProject, leaderboard = [], onQuickBid, onInitiateTakeover }) {
  const topBid = topProject ? topProject.totalBidUsd : 0;
  const targetRank1Total = topBid + 1;

  const [url, setUrl] = useState('');
  const [existingProject, setExistingProject] = useState(null);
  const [bidAmount, setBidAmount] = useState(1);
  const [previewName, setPreviewName] = useState('');
  const [previewFavicon, setPreviewFavicon] = useState('');

  // Auto-detect domain info (Name & Favicon logo)
  useEffect(() => {
    if (!url.trim()) {
      setExistingProject(null);
      setPreviewName('');
      setPreviewFavicon('');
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
      setPreviewName(found.name);
      setPreviewFavicon(found.logo);
      const diff = Math.max(1, targetRank1Total - found.totalBidUsd);
      setBidAmount(diff);
    } else {
      setExistingProject(null);
      
      // Auto format domain name (e.g. acme.com -> Acme)
      let domainHost = cleanInput.split('/')[0];
      let namePart = domainHost.split('.')[0] || domainHost;
      let formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      
      if (domainHost.includes('.')) {
        formattedName = formattedName + ' (' + domainHost + ')';
      }

      setPreviewName(formattedName);

      // High resolution Google favicon logo API
      if (domainHost.includes('.')) {
        setPreviewFavicon(`https://www.google.com/s2/favicons?domain=${domainHost}&sz=128`);
      } else {
        setPreviewFavicon('');
      }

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

    let domainHost = url.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    let defaultLogo = domainHost.includes('.') 
      ? `https://www.google.com/s2/favicons?domain=${domainHost}&sz=128`
      : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80";

    onQuickBid({
      name: existingProject ? existingProject.name : previewName,
      url: url.startsWith('http') ? url : `https://${url}`,
      tagline: existingProject ? existingProject.tagline : "Pay-to-rank featured project",
      logo: existingProject ? existingProject.logo : (previewFavicon || defaultLogo),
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
        
        <form onSubmit={handleSubmit} className="quick-bid-form" style={{ margin: 0 }}>
          <input
            type="text"
            placeholder="acme.com"
            value={url}
            onChange={e => setUrl(e.target.value)}
            className="url-input"
            required
          />

          {/* Auto-Fetched Website Name & Favicon Logo Box */}
          {url.trim() && previewName && (
            <div className="auto-detected-card">
              {previewFavicon ? (
                <img src={previewFavicon} alt={previewName} className="auto-favicon-icon" onError={(e) => { e.target.style.display='none'; }} />
              ) : (
                <div className="auto-favicon-placeholder">🌐</div>
              )}
              <span className="auto-detected-name">{previewName}</span>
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
