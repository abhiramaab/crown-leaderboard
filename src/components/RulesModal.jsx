import React from 'react';
import { X } from 'lucide-react';

export default function RulesModal({ onClose }) {
  return (
    <div className="modal-mask">
      <div className="modal-content" style={{ maxWidth: '480px' }}>
        <div className="modal-header-clean">
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>
            Rules & How It Works
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p>
            <strong>1. Pay More, Rank Higher:</strong> Your spot on the leaderboard is determined purely by your cumulative bid amount. The highest total bid stays at Rank #1.
          </p>

          <p>
            <strong>2. Pay Only the Difference:</strong> If you are already listed on the board (e.g. at $3) and #1 is at $4, you only need to pay <strong>$2</strong> to reach $5 and claim Rank #1. Everything you've previously paid stays on your listing forever!
          </p>

          <p>
            <strong>3. Minimum Bids:</strong> Anyone can outbid for just $1 more than the current rank above them.
          </p>

          <p>
            <strong>4. Leaderboard Takeover:</strong> Pay the takeover fee to lock Rank #1 for 3 full hours. No one can outbid you during this takeover period.
          </p>

          <p>
            <strong>5. Support & Inquiries:</strong> Contact support at <a href="mailto:support@bidtop.lol" style={{ color: '#38BDF8', fontWeight: 600 }}>support@bidtop.lol</a>.
          </p>
        </div>

        <button onClick={onClose} className="btn-violet-big active" style={{ marginTop: '20px' }}>
          Got It
        </button>
      </div>
    </div>
  );
}
