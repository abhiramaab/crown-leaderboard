import React from 'react';
import { Volume2, VolumeX, Key } from 'lucide-react';
import { soundEngine } from '../utils/audio';

export default function Header({ stats, onOpenBidModal, onOpenSettings, soundEnabled, setSoundEnabled }) {
  const toggleAudio = () => {
    const state = soundEngine.toggleSound();
    setSoundEnabled(state);
    if (state) soundEngine.playClickSound();
  };

  return (
    <header className="site-header">
      <div className="container">
        <div className="header-flex">
          {/* Brand */}
          <a href="#" className="brand">
            <span className="brand-icon">👑</span>
            <div>
              <div className="brand-name">
                CROWN <span className="brand-domain">.usesynoptiq.com</span>
              </div>
            </div>
          </a>

          {/* Header Action */}
          <div className="header-right">
            <button onClick={toggleAudio} className="icon-button" title="Toggle Sound">
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <button onClick={onOpenSettings} className="icon-button" title="Settings">
              <Key size={16} />
            </button>

            <button onClick={() => onOpenBidModal(null)} className="btn btn-gold">
              <span>+ Place Bid</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
