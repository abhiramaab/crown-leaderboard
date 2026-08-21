import React, { useState, useEffect } from 'react';
import { X, Upload } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { getInitialLogoSvg } from '../utils/logo';

const CATEGORIES = ["SaaS", "AI", "Tools", "Web3", "Education", "Creator"];

export default function BidModal({ targetProject, takeoverPrice, onClose, onSubmitBid, isTakeoverMode }) {
  const [name, setName] = useState(targetProject ? targetProject.name : '');
  const [url, setUrl] = useState(targetProject ? targetProject.url : '');
  const [tagline, setTagline] = useState(targetProject ? targetProject.tagline : '');
  const [logoBase64, setLogoBase64] = useState(targetProject ? targetProject.logo : '');
  const [fileName, setFileName] = useState('');
  const [category, setCategory] = useState(targetProject ? targetProject.category : 'SaaS');
  const [owner, setOwner] = useState(targetProject ? targetProject.owner : '@builder');
  const [isTakeover, setIsTakeover] = useState(!!isTakeoverMode);

  const minRequiredBid = isTakeoverMode
    ? takeoverPrice
    : targetProject
    ? Math.max(targetProject.bidAmountUsd || targetProject.totalBidUsd || 1, 1)
    : 1;

  const [bidAmount, setBidAmount] = useState(minRequiredBid);

  useEffect(() => {
    if (targetProject) {
      setName(targetProject.name || '');
      setUrl(targetProject.url || '');
      setTagline(targetProject.tagline || '');
      setLogoBase64(targetProject.logo || '');
      if (targetProject.bidAmountUsd) setBidAmount(targetProject.bidAmountUsd);
    }
  }, [targetProject]);

  useEffect(() => {
    if (isTakeoverMode) {
      setIsTakeover(true);
      setBidAmount(takeoverPrice);
    }
  }, [isTakeoverMode, takeoverPrice]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoBase64(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !url || !bidAmount) {
      alert("Please enter Website Name and URL.");
      return;
    }

    soundEngine.playClickSound();

    let domainHost = url.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
    let fallbackLogo = getInitialLogoSvg(name || domainHost);

    onSubmitBid({
      name,
      url: url.startsWith('http') ? url : `https://${url}`,
      tagline: tagline || "Featured application submission",
      logo: logoBase64 || fallbackLogo,
      category,
      owner,
      bidAmountUsd: Number(bidAmount),
      isTakeover
    });
  };

  return (
    <div className="modal-mask">
      <div className="modal-content">
        <div className="modal-header-clean">
          <div>
            <div style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a' }}>
              {isTakeover ? "👑 3-Hour Leaderboard Takeover" : "Review Details & Claim #1"}
            </div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
              Confirm your application details before proceeding to payment
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
            <X size={20} />
          </button>
        </div>

        {/* Preview Card */}
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '16px'
        }}>
          <img 
            src={logoBase64 || getInitialLogoSvg(name || url)} 
            alt={name} 
            style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} 
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = getInitialLogoSvg(name || url);
            }} 
          />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{name || "Your Application"}</div>
            <div style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {tagline || "Pay-to-rank featured submission"}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="field-label">Website Domain / URL *</label>
            <input type="text" value={url} onChange={e => setUrl(e.target.value)} className="field-input" required />
          </div>

          <div className="form-field">
            <label className="field-label">Application Name *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="field-input" required />
          </div>

          <div className="form-field">
            <label className="field-label">Description / Tagline (Optional)</label>
            <input type="text" placeholder="Auto-fetched pitch or custom headline" value={tagline} onChange={e => setTagline(e.target.value)} className="field-input" />
          </div>

          {/* Optional Logo File Upload */}
          <div className="form-field">
            <label className="field-label">Logo Image (Optional Upload)</label>
            <label className="file-upload-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}>
                <Upload size={14} color="#8b5cf6" />
                <span>{fileName ? fileName : "Upload custom logo (or leave auto-fetched favicon)"}</span>
              </div>
              <img 
                src={logoBase64 || getInitialLogoSvg(name || url)} 
                alt="Preview" 
                className="logo-preview-thumb" 
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = getInitialLogoSvg(name || url);
                }}
              />
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div className="form-field">
              <label className="field-label">Twitter / Handle</label>
              <input type="text" placeholder="@handle" value={owner} onChange={e => setOwner(e.target.value)} className="field-input" />
            </div>

            <div className="form-field">
              <label className="field-label">Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)} className="field-input">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-field" style={{ marginTop: '8px' }}>
            <label className="field-label">Total Bid Payment ($ USD)</label>
            <input
              type="number"
              min={1}
              step={1}
              value={bidAmount}
              onChange={e => setBidAmount(Number(e.target.value))}
              className="field-input"
              style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#7c3aed' }}
              required
            />
          </div>

          <button type="submit" className="btn-violet-big active" style={{ marginTop: '14px' }}>
            Proceed to Payment — ${Number(bidAmount)}
          </button>
        </form>
      </div>
    </div>
  );
}
