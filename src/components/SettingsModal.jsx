import React, { useState } from 'react';
import { X, Key } from 'lucide-react';
import { soundEngine } from '../utils/audio';

export default function SettingsModal({ onClose, onSaveConfig, currentKeyId }) {
  const [keyId, setKeyId] = useState(currentKeyId || '');
  const [keySecret, setKeySecret] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    soundEngine.playClickSound();

    const res = await onSaveConfig({ keyId, keySecret });
    if (res.success) {
      setStatusMsg("API key configuration updated!");
      setTimeout(() => onClose(), 1000);
    } else {
      setStatusMsg("Failed to save configuration.");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-head">
          <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Key size={16} /> API Configuration
          </div>
          <button onClick={onClose} className="icon-button" style={{ width: '26px', height: '26px' }}>
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="label">Key ID</label>
            <input type="text" placeholder="rzp_test_..." value={keyId} onChange={e => setKeyId(e.target.value)} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
          </div>

          <div className="form-group">
            <label className="label">Key Secret</label>
            <input type="password" placeholder="••••••••••••••••" value={keySecret} onChange={e => setKeySecret(e.target.value)} className="input" style={{ fontFamily: 'var(--font-mono)' }} />
          </div>

          {statusMsg && (
            <div style={{ color: 'var(--accent-green)', fontSize: '11px', fontWeight: 600, margin: '8px 0' }}>
              {statusMsg}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
            Save Configuration
          </button>
        </form>
      </div>
    </div>
  );
}
