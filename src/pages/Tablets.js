import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { FiTablet, FiSearch, FiDownload, FiEye, FiMapPin, FiMove, FiTool, FiUserPlus } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Tablets = () => {
  const { assets, addTransfer } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferData, setTransferData] = useState({ toLocation: '', reason: '' });

  const tablets = assets.filter(a => a.category === 'Tablet');
  const locations = ['Harare', 'Bulawayo', 'Manicaland', 'Mashonaland Central', 'Mashonaland East', 'Mashonaland West', 'Matabeleland North', 'Matabeleland South', 'Midlands', 'Masvingo'];

  const filteredTablets = tablets.filter(t =>
    t.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.serial.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const styles = {
      active: { background: '#e8f5e9', color: '#2e7d32', text: 'Active' },
      stock: { background: '#e3f2fd', color: '#1565c0', text: 'In Stock' },
      repair: { background: '#fff3e0', color: '#ef6c00', text: 'Repair' }
    };
    const s = styles[status] || styles.stock;
    return <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', background: s.background, color: s.color }}>{s.text}</span>;
  };

  const exportTablets = () => {
    const content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Tablets Inventory</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1>ZIMSTAT Tablets Inventory</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Tablets: ${tablets.length}</p>${'<table><thead><tr><th>Tag</th><th>Name</th><th>Serial</th><th>Location</th><th>Status</th><th>Assigned To</th></tr></thead><tbody>' + filteredTablets.map(t => `<tr><td>${t.tag}</td><td>${t.name}</td><td>${t.serial}</td><td>${t.location}</td><td>${t.status}</td><td>${t.assignedTo || '-'}</td></tr>`).join('') + '</tbody></table>'}</body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    saveAs(blob, `Tablets_Inventory_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Tablets inventory exported');
  };

  const stats = {
    total: tablets.length,
    active: tablets.filter(t => t.status === 'active').length,
    stock: tablets.filter(t => t.status === 'stock').length,
    repair: tablets.filter(t => t.status === 'repair').length
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Tablets</h1><p style={{ color: '#6c757d' }}>Manage tablet devices and accessories</p></div>
        <div><button onClick={exportTablets} style={{ background: 'white', border: '1px solid #e9ecef', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiDownload /> Export</button></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #006847' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.total}</div><div>Total Tablets</div></div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #2e7d32' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.active}</div><div>Active</div></div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #1565c0' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.stock}</div><div>In Stock</div></div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #ef6c00' }}><div style={{ fontSize: '28px', fontWeight: 'bold' }}>{stats.repair}</div><div>Under Repair</div></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><FiSearch /> <input type="text" placeholder="Search by tag, name, serial, or location..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, border: 'none', outline: 'none', padding: '8px' }} /></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}><th style={{ padding: '16px', textAlign: 'left' }}>Tag</th><th>Name</th><th>Serial</th><th>Location</th><th>Status</th><th>Assigned To</th><th>Actions</th></tr></thead>
            <tbody>{filteredTablets.map((t, idx) => <tr key={t.id} style={{ borderBottom: idx < filteredTablets.length - 1 ? '1px solid #e9ecef' : 'none' }}>
              <td style={{ padding: '16px' }}><code>{t.tag}</code></td><td>{t.name}</td><td><code>{t.serial}</code></td><td>{t.location}</td><td>{getStatusBadge(t.status)}</td><td>{t.assignedTo || '-'}</td>
              <td><div style={{ display: 'flex', gap: '8px' }}><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}><FiEye /></button><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FFC72C' }}><FiMapPin /></button></div></td>
            </tr>)}</tbody>
           </table>
        </div>
        {filteredTablets.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>No tablets found</div>}
      </div>
    </div>
  );
};

export default Tablets;