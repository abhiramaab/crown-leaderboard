import React, { useState, useEffect } from 'react';
import { ExternalLink } from 'lucide-react';

export default function TakeoverBanner({ activeTakeover, topProject, onInitiateTakeover }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!activeTakeover || !activeTakeover.takeoverExpiresAt) return;

    const interval = setInterval(() => {
      const diff = new Date(activeTakeover.takeoverExpiresAt).getTime() - new Date().getTime();
      if (diff <= 0) {
        setTimeLeft('00:00:00');
        clearInterval(interval);
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(
          `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
        );
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTakeover]);

  const topBidAmount = topProject ? topProject.totalBidUsd : 100;
  const takeoverPrice = Math.max(topBidAmount * 2, 100);

  return (
    <div className={`takeover-banner ${activeTakeover ? 'active' : ''}`}>
      {activeTakeover ? (
        <>
          <div className="takeover-left">
            <img src={activeTakeover.logo} alt={activeTakeover.name} className="takeover-thumb" />
            <div>
              <div style={{ fontSize: '11px', color: '#ef4444', fontWeight: 700 }}>
                👑 3-Hour Leaderboard Takeover Active
              </div>
              <div className="takeover-title" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {activeTakeover.name}
                <a href={activeTakeover.url} target="_blank" rel="noreferrer" style={{ color: '#9ca3af' }}>
                  <ExternalLink size={12} />
                </a>
              </div>
              <div className="takeover-sub">{activeTakeover.tagline}</div>
            </div>
          </div>

          <div style={{ display: 'flex', items: 'center', gap: '12px' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, color: '#ef4444' }}>
              {timeLeft || '02:59:50'}
            </div>
            <button onClick={() => onInitiateTakeover(takeoverPrice)} className="btn btn-takeover">
              Takeover (${takeoverPrice})
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="takeover-left">
            <span style={{ fontSize: '24px' }}>👑</span>
            <div>
              <div className="takeover-title">3-Hour Leaderboard Takeover</div>
              <div className="takeover-sub">
                Pay 2x top bid (${takeoverPrice}) to lock Rank #1 for 3 hours.
              </div>
            </div>
          </div>

          <button onClick={() => onInitiateTakeover(takeoverPrice)} className="btn btn-gold">
            Takeover (${takeoverPrice})
          </button>
        </>
      )}
    </div>
  );
}
