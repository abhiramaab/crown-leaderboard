import React from 'react';

export default function ActivityFeed({ activities }) {
  if (!activities || activities.length === 0) return null;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflowX: 'auto', padding: '8px 0', marginBottom: '12px', fontSize: '11px', color: 'var(--text-secondary)' }}>
      <span style={{ fontWeight: 700, color: 'var(--accent-green)', flexShrink: 0 }}>LIVE:</span>
      {activities.slice(0, 4).map((act) => (
        <div key={act.id} style={{ background: 'var(--panel-bg)', border: '1px solid var(--panel-border)', padding: '4px 8px', borderRadius: '6px', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontWeight: 600, color: '#fff' }}>{act.projectName}</span>
          <span style={{ color: 'var(--accent-green)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>+${act.amount}</span>
        </div>
      ))}
    </div>
  );
}
