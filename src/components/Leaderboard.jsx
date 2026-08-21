import React from 'react';
import { Mail } from 'lucide-react';
import { getInitialLogoSvg } from '../utils/logo';

export default function Leaderboard({ leaderboard, onOutbid, onLinkClick, onOpenRules }) {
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

      {/* Empty State when no entries exist */}
      {(!leaderboard || leaderboard.length === 0) && (
        <div style={{
          background: '#ffffff',
          border: '1.5px dashed var(--theme-border)',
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
            <img 
              src={topRank1.logo || getInitialLogoSvg(topRank1.name)} 
              alt={topRank1.name} 
              className="top-logo" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getInitialLogoSvg(topRank1.name);
              }}
            />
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
            <span style={{ fontSize: '16px', fontWeight: 800, color: '#818CF8', width: '20px' }}>
              {item.rank}
            </span>
            <img 
              src={item.logo || getInitialLogoSvg(item.name)} 
              alt={item.name} 
              className="top-logo" 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = getInitialLogoSvg(item.name);
              }}
            />
            <div className="top-info">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
              <img 
                src={item.logo || getInitialLogoSvg(item.name)} 
                alt={item.name} 
                className="row-logo" 
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getInitialLogoSvg(item.name);
                }}
              />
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
                  <span style={{ color: '#38BDF8' }}>●</span>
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

      {/* Footer text with Rules, GitHub, X & Support email */}
      <div className="footer-text">
        <button onClick={onOpenRules} className="rules-link-btn">
          Read the rules
        </button>

        {/* Social Icons & Email Links */}
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
          <a
            href="https://github.com/abhiramaab"
            target="_blank"
            rel="noreferrer"
            className="social-footer-icon"
            title="GitHub"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
            </svg>
          </a>

          <a
            href="https://x.com/abhiramaab"
            target="_blank"
            rel="noreferrer"
            className="social-footer-icon"
            title="X (Twitter)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>

          <a
            href="mailto:support@bidtop.lol"
            className="social-footer-icon"
            title="Support Email"
          >
            <Mail size={16} />
            <span style={{ fontSize: '12px', fontWeight: 600, marginLeft: '4px' }}>support@bidtop.lol</span>
          </a>
        </div>

        <div style={{ marginTop: '12px', fontSize: '11px', color: '#94a3b8' }}>
          © 2026 bidtop.lol • All rights reserved.
        </div>
      </div>
    </div>
  );
}
