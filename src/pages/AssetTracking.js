import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  FiMapPin, FiSearch, FiMove, FiCalendar, FiUser, 
  FiBox, FiDownload, FiRefreshCw, FiClock, FiCheckCircle,
  FiAlertCircle, FiNavigation
} from 'react-icons/fi';
import { toast } from 'react-toastify';

const AssetTracking = () => {
  const { assets, transfers, assignments } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferData, setTransferData] = useState({
    assetId: '',
    toLocation: '',
    reason: '',
    authorizedBy: ''
  });
  const [filterStatus, setFilterStatus] = useState('all');
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersRef = useRef({});

  // Filter assets
  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          asset.serial.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || asset.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Initialize Map
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;
    
    leafletMap.current = L.map(mapRef.current).setView([-19.0154, 29.1549], 6);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(leafletMap.current);
    
    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  // Update markers when assets change
  useEffect(() => {
    if (!leafletMap.current) return;
    
    // Clear existing markers
    Object.values(markersRef.current).forEach(marker => {
      if (leafletMap.current) {
        leafletMap.current.removeLayer(marker);
      }
    });
    markersRef.current = {};
    
    // Add new markers
    filteredAssets.forEach(asset => {
      if (asset.lat && asset.lng) {
        const color = asset.status === 'active' ? '#006847' : 
                      asset.status === 'stock' ? '#FFC72C' : 
                      asset.status === 'repair' ? '#DE3C1B' : '#888';
        
        const marker = L.marker([asset.lat, asset.lng], {
          icon: L.divIcon({
            className: 'custom-marker',
            html: `<div style="
              width: 24px;
              height: 24px;
              background: ${color};
              border: 3px solid white;
              border-radius: 50%;
              box-shadow: 0 2px 8px rgba(0,0,0,0.2);
              cursor: pointer;
              transition: transform 0.2s;
            "></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          })
        }).addTo(leafletMap.current);
        
        marker.bindPopup(`
          <div style="font-family: Inter, sans-serif; min-width: 200px;">
            <div style="font-weight: bold; margin-bottom: 8px;">${asset.tag} - ${asset.name}</div>
            <div style="font-size: 12px; margin-bottom: 4px;"><strong>Serial:</strong> ${asset.serial}</div>
            <div style="font-size: 12px; margin-bottom: 4px;"><strong>Status:</strong> 
              <span style="color: ${color};">${asset.status}</span>
            </div>
            <div style="font-size: 12px; margin-bottom: 8px;"><strong>Location:</strong> ${asset.location}</div>
            <button 
              onclick="window.dispatchEvent(new CustomEvent('trackAsset', { detail: { assetId: ${asset.id} } }))"
              style="
                width: 100%;
                padding: 6px;
                background: #006847;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-size: 11px;
              "
            >
              View Details
            </button>
          </div>
        `);
        
        markersRef.current[asset.id] = marker;
      }
    });
    
    // Add event listener for popup buttons
    window.addEventListener('trackAsset', (e) => {
      const asset = assets.find(a => a.id === e.detail.assetId);
      if (asset) {
        setSelectedAsset(asset);
        setTransferData({ ...transferData, assetId: asset.id });
      }
    });
    
    return () => {
      window.removeEventListener('trackAsset', () => {});
    };
  }, [filteredAssets, assets]);

  const handleTransfer = () => {
    if (!transferData.toLocation || !transferData.reason) {
      toast.warning('Please fill in all required fields');
      return;
    }
    
    const transfer = {
      assetId: transferData.assetId,
      assetName: selectedAsset?.name,
      fromLocation: selectedAsset?.location,
      toLocation: transferData.toLocation,
      reason: transferData.reason,
      authorizedBy: transferData.authorizedBy || 'Admin',
      transferDate: new Date().toISOString()
    };
    
    // Update asset location
    const updatedAssets = assets.map(asset => 
      asset.id === transferData.assetId 
        ? { ...asset, location: transferData.toLocation }
        : asset
    );
    
    localStorage.setItem('zimstat_assets', JSON.stringify(updatedAssets));
    toast.success(`Asset transferred to ${transferData.toLocation}`);
    setShowTransferModal(false);
    setTransferData({ assetId: '', toLocation: '', reason: '', authorizedBy: '' });
    setSelectedAsset(null);
  };

  const handleViewOnMap = (asset) => {
    if (leafletMap.current && asset.lat && asset.lng) {
      leafletMap.current.setView([asset.lat, asset.lng], 12);
      if (markersRef.current[asset.id]) {
        markersRef.current[asset.id].openPopup();
      }
    } else {
      toast.info('Asset location not available');
    }
  };

  const getAssetHistory = (assetId) => {
    return transfers.filter(t => t.assetId === assetId).slice(-5);
  };

  const locations = [
    'Harare', 'Bulawayo', 'Manicaland', 'Mashonaland Central', 
    'Mashonaland East', 'Mashonaland West', 'Matabeleland North', 
    'Matabeleland South', 'Midlands', 'Masvingo',
    'Buhera', 'Chimanimani', 'Chipinge', 'Mutare', 'Gweru', 'Kwekwe'
  ];

  return (
    <div style={{ animation: 'fadeInUp 0.5s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Asset Tracking</h1>
          <p style={{ color: '#6c757d', fontSize: '14px' }}>Track and monitor asset locations in real-time</p>
        </div>
        <button 
          onClick={() => window.location.href = '/reports?type=tracking'}
          style={{
            background: '#006847',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <FiDownload /> Export Tracking Report
        </button>
      </div>

      {/* Filters */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '20px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '200px', display: 'flex', alignItems: 'center', gap: '8px', background: '#f8f9fa', padding: '8px 12px', borderRadius: '8px' }}>
            <FiSearch size={18} style={{ color: '#6c757d' }} />
            <input
              type="text"
              placeholder="Search by tag, name, or serial number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ flex: 1, border: 'none', background: 'none', outline: 'none', fontSize: '14px' }}
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #e9ecef', borderRadius: '8px', background: 'white' }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="stock">In Stock</option>
            <option value="repair">Under Repair</option>
          </select>
          <button
            onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
              toast.info('Filters reset');
            }}
            style={{ padding: '8px 16px', background: '#f8f9fa', border: '1px solid #e9ecef', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <FiRefreshCw size={14} /> Reset
          </button>
        </div>
      </div>

      {/* Map and List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '20px' }}>
        {/* Map */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E2A3A', marginBottom: '16px' }}>
            Asset Location Map
          </h3>
          <div ref={mapRef} style={{ height: '500px', borderRadius: '12px', overflow: 'hidden', background: '#f8f9fa' }} />
          <div style={{ marginTop: '12px', display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#006847', border: '2px solid white', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
              <span style={{ fontSize: '11px' }}>Active Assets</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#FFC72C', border: '2px solid white', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
              <span style={{ fontSize: '11px' }}>In Stock</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#DE3C1B', border: '2px solid white', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
              <span style={{ fontSize: '11px' }}>Under Repair</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FiMapPin size={12} style={{ color: '#006847' }} />
              <span style={{ fontSize: '11px' }}>Click marker for details</span>
            </div>
          </div>
        </div>

        {/* Asset List */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E2A3A', marginBottom: '16px' }}>
            Assets List ({filteredAssets.length})
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e9ecef' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#6c757d' }}>Asset Tag</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#6c757d' }}>Name</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#6c757d' }}>Serial</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#6c757d' }}>Location</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#6c757d' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#6c757d' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.map((asset, idx) => {
                  const statusColor = asset.status === 'active' ? '#006847' : 
                                      asset.status === 'stock' ? '#FFC72C' : 
                                      asset.status === 'repair' ? '#DE3C1B' : '#888';
                  return (
                    <tr key={asset.id} style={{ borderBottom: idx < filteredAssets.length - 1 ? '1px solid #e9ecef' : 'none' }}>
                      <td style={{ padding: '12px' }}><code style={{ background: '#f8f9fa', padding: '4px 8px', borderRadius: '4px' }}>{asset.tag}</code></td>
                      <td style={{ padding: '12px' }}>{asset.name}</td>
                      <td style={{ padding: '12px' }}><code>{asset.serial}</code></td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <FiMapPin size={12} style={{ color: '#6c757d' }} /> {asset.location}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ color: statusColor, fontWeight: '500' }}>
                          {asset.status === 'active' ? 'Active' : asset.status === 'stock' ? 'In Stock' : asset.status === 'repair' ? 'Under Repair' : asset.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={() => handleViewOnMap(asset)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}
                            title="View on Map"
                          >
                            <FiNavigation size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedAsset(asset);
                              setTransferData({ ...transferData, assetId: asset.id });
                              setShowTransferModal(true);
                            }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FFC72C' }}
                            title="Transfer Asset"
                          >
                            <FiMove size={16} />
                          </button>
                          <button
                            onClick={() => {
                              const history = getAssetHistory(asset.id);
                              toast.info(`${asset.tag} has ${history.length} transfer records`);
                            }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6c757d' }}
                            title="View History"
                          >
                            <FiClock size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredAssets.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
              No assets found matching your search
            </div>
          )}
        </div>
      </div>

      {/* Transfer Modal */}
      {showTransferModal && selectedAsset && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(4px)'
        }} onClick={() => setShowTransferModal(false)}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ color: '#1E2A3A' }}>Transfer Asset</h3>
              <button onClick={() => setShowTransferModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
            </div>
            <div style={{ marginBottom: '16px', padding: '12px', background: '#f8f9fa', borderRadius: '8px' }}>
              <div><strong>Asset:</strong> {selectedAsset.tag} - {selectedAsset.name}</div>
              <div><strong>Current Location:</strong> {selectedAsset.location}</div>
              <div><strong>Serial Number:</strong> {selectedAsset.serial}</div>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500' }}>New Location *</label>
              <select
                value={transferData.toLocation}
                onChange={(e) => setTransferData({ ...transferData, toLocation: e.target.value })}
                style={{ width: '100%', padding: '10px', border: '1px solid #e9ecef', borderRadius: '8px' }}
              >
                <option value="">Select Location</option>
                {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500' }}>Reason for Transfer *</label>
              <textarea
                value={transferData.reason}
                onChange={(e) => setTransferData({ ...transferData, reason: e.target.value })}
                style={{ width: '100%', padding: '10px', border: '1px solid #e9ecef', borderRadius: '8px', minHeight: '80px' }}
                placeholder="e.g., Department relocation, Staff movement, etc."
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500' }}>Authorized By</label>
              <input
                type="text"
                value={transferData.authorizedBy}
                onChange={(e) => setTransferData({ ...transferData, authorizedBy: e.target.value })}
                style={{ width: '100%', padding: '10px', border: '1px solid #e9ecef', borderRadius: '8px' }}
                placeholder="Authorizing officer name"
              />
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowTransferModal(false)}
                style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #e9ecef', borderRadius: '8px', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                onClick={handleTransfer}
                style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetTracking;