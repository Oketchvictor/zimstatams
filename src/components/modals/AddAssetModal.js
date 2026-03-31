import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { FiPlus, FiSave, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useAppContext } from '../../context/AppContext';

const AddAssetModal = ({ show, onHide, onSave }) => {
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
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.category || !formData.location) {
      toast.warning('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    try {
      const newAsset = {
        ...formData,
        id: Date.now(),
        tag: `ZIM-${formData.category.substring(0,3).toUpperCase()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        value: parseFloat(formData.value) || 0,
        purchaseDate: new Date().toISOString().slice(0,10),
        lat: -19.0154,
        lng: 29.1549,
        status: 'stock'
      };
      
      addAsset(newAsset);
      toast.success(`Asset ${newAsset.name} added successfully`);
      if (onSave) onSave(newAsset);
      onHide();
      
      setFormData({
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
    } catch (error) {
      console.error('Error creating asset:', error);
      toast.error('Failed to create asset');
    } finally {
      setLoading(false);
    }
  };

  // Styles
  const modalStyles = {
    content: {
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
    },
    header: {
      padding: '18px 24px',
      borderBottom: '1px solid #e9ecef',
      background: 'white',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    title: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#1E2A3A',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      margin: 0
    },
    closeBtn: {
      width: '32px',
      height: '32px',
      borderRadius: '8px',
      background: '#f8f9fa',
      border: '1px solid #e9ecef',
      color: '#6c757d',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },
    body: {
      padding: '24px',
      maxHeight: '65vh',
      overflowY: 'auto'
    },
    row: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px',
      marginBottom: '16px'
    },
    label: {
      display: 'block',
      marginBottom: '6px',
      fontSize: '12px',
      fontWeight: '500',
      color: '#495057'
    },
    requiredStar: {
      color: '#dc3545',
      marginLeft: '4px'
    },
    input: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none',
      boxSizing: 'border-box',
      transition: 'border-color 0.2s'
    },
    select: {
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: 'white',
      cursor: 'pointer',
      outline: 'none',
      boxSizing: 'border-box'
    },
    footer: {
      padding: '16px 24px',
      borderTop: '1px solid #e9ecef',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px',
      background: '#fafbfc'
    },
    cancelBtn: {
      padding: '8px 20px',
      background: 'white',
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'background 0.2s'
    },
    submitBtn: {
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
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="md"
      dialogClassName="add-asset-modal"
      style={{ marginLeft: 'auto', marginRight: 'auto' }}
    >
      <div style={modalStyles.content}>
        <div style={modalStyles.header}>
          <div style={modalStyles.title}>
            <FiPlus style={{ color: '#006847' }} /> Add New Asset
          </div>
          <button
            onClick={onHide}
            style={modalStyles.closeBtn}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#e9ecef';
              e.currentTarget.style.color = '#495057';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f8f9fa';
              e.currentTarget.style.color = '#6c757d';
            }}
          >
            <FiX size={16} />
          </button>
        </div>

        <div style={modalStyles.body}>
          <div style={modalStyles.row}>
            <div>
              <label style={modalStyles.label}>Asset Name <span style={modalStyles.requiredStar}>*</span></label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={modalStyles.input}
                placeholder="e.g., Dell XPS 15"
                onFocus={(e) => e.target.style.borderColor = '#006847'}
                onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
              />
            </div>
            <div>
              <label style={modalStyles.label}>Category <span style={modalStyles.requiredStar}>*</span></label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                style={modalStyles.select}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={modalStyles.row}>
            <div>
              <label style={modalStyles.label}>Serial Number</label>
              <input
                type="text"
                name="serial"
                value={formData.serial}
                onChange={handleChange}
                style={modalStyles.input}
                placeholder="Manufacturer serial"
                onFocus={(e) => e.target.style.borderColor = '#006847'}
                onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
              />
            </div>
            <div>
              <label style={modalStyles.label}>Brand / Make</label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                style={modalStyles.input}
                placeholder="e.g., Dell, HP"
                onFocus={(e) => e.target.style.borderColor = '#006847'}
                onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
              />
            </div>
          </div>

          <div style={modalStyles.row}>
            <div>
              <label style={modalStyles.label}>Model / Specs</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                style={modalStyles.input}
                placeholder="e.g., XPS 15 9530"
                onFocus={(e) => e.target.style.borderColor = '#006847'}
                onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
              />
            </div>
            <div>
              <label style={modalStyles.label}>Location <span style={modalStyles.requiredStar}>*</span></label>
              <select
                name="location"
                value={formData.location}
                onChange={handleChange}
                style={modalStyles.select}
              >
                {zimstatProvinces.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          <div style={modalStyles.row}>
            <div>
              <label style={modalStyles.label}>Condition</label>
              <select
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                style={modalStyles.select}
              >
                <option>New</option>
                <option>Excellent</option>
                <option>Good</option>
                <option>Fair</option>
              </select>
            </div>
            <div>
              <label style={modalStyles.label}>Value (USD)</label>
              <input
                type="number"
                name="value"
                value={formData.value}
                onChange={handleChange}
                style={modalStyles.input}
                placeholder="0.00"
                onFocus={(e) => e.target.style.borderColor = '#006847'}
                onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
              />
            </div>
          </div>
        </div>

        <div style={modalStyles.footer}>
          <button
            onClick={onHide}
            style={modalStyles.cancelBtn}
            onMouseEnter={(e) => e.currentTarget.style.background = '#f8f9fa'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              ...modalStyles.submitBtn,
              opacity: loading ? 0.7 : 1
            }}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.background = '#005538')}
            onMouseLeave={(e) => !loading && (e.currentTarget.style.background = '#006847')}
          >
            <FiSave size={14} /> {loading ? 'Saving...' : 'Save Asset'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AddAssetModal;