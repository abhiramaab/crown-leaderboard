import React from 'react';
import SynoptiqWordmark from './SynoptiqWordmark';

export default function Leaderboard({ leaderboard, onOutbid, onLinkClick }) {
  const topRank1 = leaderboard && leaderboard.length > 0 ? leaderboard[0] : null;
  const topRank2And3 = leaderboard && leaderboard.length > 1 ? leaderboard.slice(1, 3) : [];
  const everyoneElse = leaderboard && leaderboard.length > 3 ? leaderboard.slice(3) : [];

  return (
    <div>
      {/* Board Header */}
      <div className="board-header">
        <span>THE BOARD</span>
        <span>Rank • Total</span>
      </div>

      {/* Empty State when no fake entries exist */}
      {(!leaderboard || leaderboard.length === 0) && (
        <div style={{
          background: '#ffffff',
          border: '1.5px dashed var(--violet-border)',
          borderRadius: '16px',
          padding: '36px 20px',
          textAlign: 'center',
          margin: '12px 0 24px 0'
        }}>
          <div style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
            No projects on the board yet
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>
            Be the very first builder to claim Rank #1 and get featured!
          </p>
          <button
            onClick={() => onOutbid(null)}
            className="btn-violet-big active"
            style={{ display: 'inline-flex', width: 'auto', padding: '10px 24px' }}
          >
            Claim #1 Spot
          </button>
        </div>
      )}

      {/* Rank #1 Card */}
      {topRank1 && (
        <div className="top-card rank-1">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span className="rank-badge-pill">
              HOLDING #1
            </span>
            <span style={{ fontSize: '11px', color: '#9ca3af', fontFamily: 'var(--font-mono)' }}>
              {topRank1.isTakeover ? '3-Hour Lock Active' : 'Top Spot'}
            </span>
          </div>

          <div className="top-card-header">
            <img src={topRank1.logo} alt={topRank1.name} className="top-logo" />
            <div className="top-info">
              <a
                href={topRank1.url}
                target="_blank"
                rel="noreferrer"
                onClick={() => onLinkClick(topRank1.id)}
                className="top-title"
              >
                {topRank1.name}
              </a>
              <span className="top-time">Just now</span>
              <p className="top-tagline">{topRank1.tagline}</p>
            </div>
          </div>

          <div className="top-stats-row">
            <div className="stat-item">
              <span className="stat-val">${topRank1.totalBidUsd}</span>
              <span className="stat-lbl">PAY</span>
            </div>

            <div className="stat-item">
              <span className="stat-val">{topRank1.clicks || 0}</span>
              <span className="stat-lbl">CLICKS</span>
            </div>

            <div className="stat-item">
              <span className="stat-val">
                ${(topRank1.totalBidUsd / Math.max(topRank1.clicks || 1, 1)).toFixed(2)}
              </span>
              <span className="stat-lbl">PER CLICK</span>
            </div>

            <button
              onClick={() => onOutbid(topRank1)}
              className="btn-outbid-outline"
            >
              Outbid for ${topRank1.totalBidUsd + 1}
            </button>
          </div>
        </div>
      )}

      {/* Rank #2 & #3 Cards */}
      {topRank2And3.map(item => (
        <div key={item.id} className="top-card">
          <div className="top-card-header" style={{ marginBottom: 0 }}>
            <span style={{ fontSize: '16px', fontWeight: 800, color: '#8b5cf6', width: '20px' }}>
              {item.rank}
            </span>
            <img src={item.logo} alt={item.name} className="top-logo" />
            <div className="top-info">
              <div style={{ display: 'flex', alignItems: 'center', justify: 'space-between' }}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => onLinkClick(item.id)}
                  className="top-title"
                  style={{ fontSize: '14px' }}
                >
                  {item.name}
                </a>
                <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-mono)' }}>
                  ${item.totalBidUsd}
                </span>
              </div>
              <p className="top-tagline" style={{ fontSize: '12px' }}>{item.tagline}</p>
              <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                {item.clicks || 0} clicks • ${(item.totalBidUsd / Math.max(item.clicks || 1, 1)).toFixed(2)} per click
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Everyone Else Header */}
      {everyoneElse.length > 0 && (
        <div style={{ textAlign: 'center', fontSize: '11px', color: '#9ca3af', margin: '20px 0 10px 0', textTransform: 'lowercase' }}>
          — everyone else —
        </div>
      )}

      {/* Everyone Else (#4 and below list rows) */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {everyoneElse.map(item => (
          <div key={item.id} className="list-row">
            <div className="row-left-section">
              <span className="row-rank">{item.rank}</span>
              <img src={item.logo} alt={item.name} className="row-logo" />
              <div className="row-details">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => onLinkClick(item.id)}
                  className="row-name"
                >
                  {item.name} <span style={{ fontWeight: 400, color: '#64748b' }}>— {item.tagline}</span>
                </a>
                <div className="row-meta">
                  <span style={{ color: '#8b5cf6' }}>●</span>
                  <span>{item.clicks || 0} clicks</span>
                  <span>•</span>
                  <span>by {item.owner}</span>
                </div>
              </div>
            </div>

            <div className="row-price">
              ${item.totalBidUsd}
            </div>
          </div>
        ))}
      </div>

      {/* Footer text */}
      <div className="footer-text">
        <a href="#rules">Read the rules</a>
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
          <span>Brought to you</span>
          <SynoptiqWordmark height={16} />
          <span>• crown.usesynoptiq.com</span>
        </div>
      </div>
    </div>
  );
}
