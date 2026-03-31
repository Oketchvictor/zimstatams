import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { FiLaptop, FiSearch, FiDownload, FiEye, FiMapPin } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Laptops = () => {
  const { assets } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const laptops = assets.filter(a => a.category === 'Laptop');
  
  const filteredLaptops = laptops.filter(l =>
    l.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.serial.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const styles = { active: { background: '#e8f5e9', color: '#2e7d32' }, stock: { background: '#e3f2fd', color: '#1565c0' }, repair: { background: '#fff3e0', color: '#ef6c00' } };
    const s = styles[status] || styles.stock;
    return <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', background: s.background, color: s.color }}>{status === 'active' ? 'Active' : status === 'stock' ? 'In Stock' : 'Repair'}</span>;
  };

  const exportLaptops = () => {
    const content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Laptops Inventory</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1>ZIMSTAT Laptops Inventory</h1><p>Total Laptops: ${laptops.length}</p>${'<table><thead><tr><th>Tag</th><th>Name</th><th>Serial</th><th>Location</th><th>Status</th><th>Assigned To</th></tr></thead><tbody>' + filteredLaptops.map(l => `<tr><td>${l.tag}</td><td>${l.name}</td><td>${l.serial}</td><td>${l.location}</td><td>${l.status}</td><td>${l.assignedTo || '-'}</td></tr>`).join('') + '</tbody></table>'}</body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    saveAs(blob, `Laptops_Inventory_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Laptops inventory exported');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Laptops</h1><p style={{ color: '#6c757d' }}>Manage laptop devices</p></div>
        <button onClick={exportLaptops} style={{ background: 'white', border: '1px solid #e9ecef', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiDownload /> Export</button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><FiSearch /> <input type="text" placeholder="Search laptops..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, border: 'none', outline: 'none', padding: '8px' }} /></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}><th>Tag</th><th>Name</th><th>Serial</th><th>Location</th><th>Status</th><th>Assigned To</th><th>Actions</th></tr></thead>
            <tbody>{filteredLaptops.map((l, idx) => <tr key={l.id} style={{ borderBottom: idx < filteredLaptops.length - 1 ? '1px solid #e9ecef' : 'none' }}>
              <td style={{ padding: '16px' }}><code>{l.tag}</code></td><td>{l.name}</td><td><code>{l.serial}</code></td><td>{l.location}</td><td>{getStatusBadge(l.status)}</td><td>{l.assignedTo || '-'}</td>
              <td><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}><FiEye /></button></td>
            </tr>)}</tbody>
           </table>
        </div>
      </div>
    </div>
  );
};

export default Laptops;