import React, { useState, useEffect } from 'react';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { soundEngine } from '../utils/audio';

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
    ? Math.max(targetProject.totalBidUsd + 1, 1)
    : 1;

  const [bidAmount, setBidAmount] = useState(minRequiredBid);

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
      alert("Please fill in Project Name, URL, and Bid Amount.");
      return;
    }

    soundEngine.playClickSound();

    onSubmitBid({
      name,
      url: url.startsWith('http') ? url : `https://${url}`,
      tagline: tagline || "Featured product submission",
      logo: logoBase64 || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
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
          <div style={{ fontSize: '16px', fontWeight: 800, color: '#0f172a' }}>
            {isTakeover ? "3-Hour Takeover" : targetProject ? `Outbid #${targetProject.rank}` : "Submit & Rank"}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="field-label">Project Name *</label>
            <input type="text" placeholder="e.g. Synoptiq AI" value={name} onChange={e => setName(e.target.value)} className="field-input" required />
          </div>

          <div className="form-field">
            <label className="field-label">Website URL *</label>
            <input type="url" placeholder="https://yourproduct.com" value={url} onChange={e => setUrl(e.target.value)} className="field-input" required />
          </div>

          <div className="form-field">
            <label className="field-label">Tagline</label>
            <input type="text" placeholder="One line pitch" value={tagline} onChange={e => setTagline(e.target.value)} className="field-input" />
          </div>

          {/* Optional Logo Upload File Picker */}
          <div className="form-field">
            <label className="field-label">Logo (Optional File Upload)</label>
            <label className="file-upload-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#475569' }}>
                <Upload size={14} color="#8b5cf6" />
                <span>{fileName ? fileName : "Upload custom logo image"}</span>
              </div>
              {logoBase64 ? (
                <img src={logoBase64} alt="Preview" className="logo-preview-thumb" />
              ) : (
                <ImageIcon size={16} color="#94a3b8" />
              )}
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
            <label className="field-label">Bid Amount ($ USD)</label>
            <input
              type="number"
              min={minRequiredBid}
              step={1}
              value={bidAmount}
              onChange={e => setBidAmount(Number(e.target.value))}
              className="field-input"
              style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#7c3aed' }}
              required
            />
          </div>

          <button type="submit" className="btn-violet-big active" style={{ marginTop: '12px' }}>
            Pay ${Number(bidAmount)} & Get Ranked
          </button>
        </form>
      </div>
    </div>
  );
}
