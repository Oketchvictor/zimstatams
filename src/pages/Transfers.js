import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { FiRepeat, FiSearch, FiDownload, FiEye, FiMapPin, FiCheckCircle, FiClock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Transfers = () => {
  const { transfers, assets, addTransfer } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [transferData, setTransferData] = useState({ toLocation: '', reason: '' });

  const locations = ['Harare', 'Bulawayo', 'Manicaland', 'Mashonaland Central', 'Mashonaland East', 'Mashonaland West', 'Matabeleland North', 'Matabeleland South', 'Midlands', 'Masvingo'];

  const filteredTransfers = transfers.filter(t => {
    const asset = assets.find(a => a.id === t.assetId);
    return (asset?.tag?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            asset?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.fromLocation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.toLocation?.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const getStatusBadge = (status) => {
    if (status === 'completed') return <span style={{ color: '#2e7d32' }}><FiCheckCircle size={12} /> Completed</span>;
    if (status === 'pending') return <span style={{ color: '#ed6c02' }}><FiClock size={12} /> Pending</span>;
    return <span style={{ color: '#006847' }}><FiMapPin size={12} /> In Transit</span>;
  };

  const exportTransfers = () => {
    const content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Transfer History</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1>Asset Transfer History</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Transfers: ${transfers.length}</p>${'<table><thead><tr><th>Asset Tag</th><th>Asset Name</th><th>From</th><th>To</th><th>Date</th><th>Status</th></tr></thead><tbody>' + transfers.map(t => {
      const asset = assets.find(a => a.id === t.assetId);
      return `<tr><td>${asset?.tag || 'N/A'}</td><td>${asset?.name || 'N/A'}</td><td>${t.fromLocation}</td><td>${t.toLocation}</td><td>${new Date(t.transferDate).toLocaleDateString()}</td><td>${t.status}</td></tr>`;
    }).join('') + '</tbody></table>'}</body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    saveAs(blob, `Transfer_History_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Transfer history exported');
  };

  const stats = {
    total: transfers.length,
    completed: transfers.filter(t => t.status === 'completed').length,
    pending: transfers.filter(t => t.status === 'pending').length,
    inTransit: transfers.filter(t => t.status === 'in_transit').length
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Asset Transfers</h1><p style={{ color: '#6c757d' }}>Track asset movement between locations</p></div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={exportTransfers} style={{ background: 'white', border: '1px solid #e9ecef', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiDownload /> Export</button>
          <button onClick={() => setShowTransferModal(true)} style={{ background: '#006847', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiRepeat /> New Transfer</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #006847' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.total}</div><div style={{ fontSize: '12px', color: '#6c757d' }}>Total Transfers</div></div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #2e7d32' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.completed}</div><div style={{ fontSize: '12px', color: '#6c757d' }}>Completed</div></div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #ed6c02' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.pending}</div><div style={{ fontSize: '12px', color: '#6c757d' }}>Pending</div></div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #006847' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.inTransit}</div><div style={{ fontSize: '12px', color: '#6c757d' }}>In Transit</div></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><FiSearch /> <input type="text" placeholder="Search transfers..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, border: 'none', outline: 'none', padding: '8px' }} /></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}><th style={{ padding: '16px', textAlign: 'left' }}>Asset Tag</th><th>Asset Name</th><th>From</th><th>To</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{filteredTransfers.map((t, idx) => {
              const asset = assets.find(a => a.id === t.assetId);
              return <tr key={t.id} style={{ borderBottom: idx < filteredTransfers.length - 1 ? '1px solid #e9ecef' : 'none' }}>
                <td style={{ padding: '16px' }}><code>{asset?.tag || 'N/A'}</code></td>
                <td>{asset?.name || 'N/A'}</td>
                <td>{t.fromLocation}</td>
                <td>{t.toLocation}</td>
                <td>{new Date(t.transferDate).toLocaleDateString()}</td>
                <td>{getStatusBadge(t.status)}</td>
                <td><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}><FiEye /></button></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </div>

      {showTransferModal && (
        <div className="modal-overlay" onClick={() => setShowTransferModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <h3>Transfer Asset</h3>
            <select onChange={(e) => setSelectedAsset(assets.find(a => a.id === parseInt(e.target.value)))} style={{ width: '100%', padding: '10px', margin: '16px 0', border: '1px solid #ddd', borderRadius: '8px' }}><option value="">Select Asset</option>{assets.filter(a => a.status !== 'repair').map(a => <option key={a.id} value={a.id}>{a.tag} - {a.name}</option>)}</select>
            <select value={transferData.toLocation} onChange={(e) => setTransferData({...transferData, toLocation: e.target.value})} style={{ width: '100%', padding: '10px', marginBottom: '16px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="">Select Destination</option>{locations.map(l => <option key={l} value={l}>{l}</option>)}</select>
            <textarea placeholder="Reason for transfer" value={transferData.reason} onChange={(e) => setTransferData({...transferData, reason: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', minHeight: '80px', marginBottom: '20px' }} />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}><button onClick={() => setShowTransferModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px' }}>Cancel</button><button onClick={() => { if (selectedAsset && transferData.toLocation) { addTransfer({ assetId: selectedAsset.id, fromLocation: selectedAsset.location, toLocation: transferData.toLocation, reason: transferData.reason, status: 'completed' }); toast.success('Asset transferred'); setShowTransferModal(false); setTransferData({ toLocation: '', reason: '' }); } else { toast.warning('Please select asset and destination'); } }} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px' }}>Confirm Transfer</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transfers;