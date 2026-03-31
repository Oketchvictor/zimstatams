import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { FiSave, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

const AddAsset = () => {
  const navigate = useNavigate();
  const { addAsset, categories, zimstatProvinces } = useAppContext();
  const [formData, setFormData] = useState({
    name: '',
    category: 'Tablet',
    serial: '',
    brand: '',
    model: '',
    location: 'Harare',
    condition: 'Good',
    value: '',
    status: 'stock'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.location) {
      toast.warning('Please fill in all required fields');
      return;
    }
    
    const newAsset = {
      ...formData,
      id: Date.now(),
      tag: `ZIM-${formData.category.substring(0,3).toUpperCase()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      value: parseFloat(formData.value) || 0,
      purchaseDate: new Date().toISOString().slice(0,10),
      lat: -19.0154,
      lng: 29.1549
    };
    
    addAsset(newAsset);
    toast.success(`Asset ${newAsset.name} added successfully`);
    navigate('/');
  };

  // Styles
  const pageContainerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100vh - 120px)',
    padding: '20px'
  };

  const formContainerStyle = {
    maxWidth: '650px',
    width: '100%',
    background: 'white',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    overflow: 'hidden'
  };

  const headerStyle = {
    padding: '20px 24px',
    borderBottom: '1px solid #e9ecef',
    background: 'white'
  };

  const titleStyle = {
    fontSize: '22px',
    fontWeight: 'bold',
    color: '#1E2A3A',
    margin: 0
  };

  const subtitleStyle = {
    fontSize: '13px',
    color: '#6c757d',
    marginTop: '4px'
  };

  const bodyStyle = {
    padding: '24px'
  };

  const rowStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    marginBottom: '16px'
  };

  const fullWidthStyle = {
    marginBottom: '16px'
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontSize: '12px',
    fontWeight: '500',
    color: '#495057'
  };

  const requiredStarStyle = {
    color: '#dc3545',
    marginLeft: '4px'
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #dee2e6',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box'
  };

  const selectStyle = {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #dee2e6',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: 'white',
    cursor: 'pointer',
    outline: 'none',
    boxSizing: 'border-box'
  };

  const footerStyle = {
    padding: '16px 24px',
    borderTop: '1px solid #e9ecef',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    background: '#fafbfc'
  };

  const cancelButtonStyle = {
    padding: '8px 20px',
    background: 'white',
    border: '1px solid #dee2e6',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'background 0.2s'
  };

  const submitButtonStyle = {
    padding: '8px 20px',
    background: '#006847',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'background 0.2s'
  };

  return (
    <div style={pageContainerStyle}>
      <div style={formContainerStyle}>
        <div style={headerStyle}>
          <h1 style={titleStyle}>Add New Asset</h1>
          <p style={subtitleStyle}>Register a new asset in the ZIMSTAT system</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={bodyStyle}>
            <div style={rowStyle}>
              <div>
                <label style={labelStyle}>Asset Name <span style={requiredStarStyle}>*</span></label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  style={inputStyle}
                  placeholder="e.g., Dell XPS 15"
                  onFocus={(e) => e.target.style.borderColor = '#006847'}
                  onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                />
              </div>
              <div>
                <label style={labelStyle}>Category <span style={requiredStarStyle}>*</span></label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  style={selectStyle}
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div style={rowStyle}>
              <div>
                <label style={labelStyle}>Serial Number</label>
                <input
                  type="text"
                  value={formData.serial}
                  onChange={(e) => setFormData({...formData, serial: e.target.value})}
                  style={inputStyle}
                  placeholder="Manufacturer serial"
                  onFocus={(e) => e.target.style.borderColor = '#006847'}
                  onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                />
              </div>
              <div>
                <label style={labelStyle}>Brand / Make</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({...formData, brand: e.target.value})}
                  style={inputStyle}
                  placeholder="e.g., Dell, HP, Apple"
                  onFocus={(e) => e.target.style.borderColor = '#006847'}
                  onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                />
              </div>
            </div>

            <div style={rowStyle}>
              <div>
                <label style={labelStyle}>Model / Specs</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({...formData, model: e.target.value})}
                  style={inputStyle}
                  placeholder="e.g., XPS 15 9530"
                  onFocus={(e) => e.target.style.borderColor = '#006847'}
                  onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                />
              </div>
              <div>
                <label style={labelStyle}>Location <span style={requiredStarStyle}>*</span></label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  style={selectStyle}
                >
                  {zimstatProvinces.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <div style={rowStyle}>
              <div>
                <label style={labelStyle}>Condition</label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({...formData, condition: e.target.value})}
                  style={selectStyle}
                >
                  <option>New</option>
                  <option>Excellent</option>
                  <option>Good</option>
                  <option>Fair</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Value (USD)</label>
                <input
                  type="number"
                  value={formData.value}
                  onChange={(e) => setFormData({...formData, value: e.target.value})}
                  style={inputStyle}
                  placeholder="0.00"
                  onFocus={(e) => e.target.style.borderColor = '#006847'}
                  onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                />
              </div>
            </div>
          </div>

          <div style={footerStyle}>
            <button
              type="button"
              onClick={() => navigate(-1)}
              style={cancelButtonStyle}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
            >
              <FiX size={16} /> Cancel
            </button>
            <button
              type="submit"
              style={submitButtonStyle}
              onMouseEnter={(e) => e.currentTarget.style.background = '#005538'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#006847'}
            >
              <FiSave size={16} /> Save Asset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAsset;