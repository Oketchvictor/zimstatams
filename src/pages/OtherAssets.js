import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { FiPackage, FiSearch, FiDownload, FiEye } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const OtherAssets = () => {
  const { assets } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const otherAssets = assets.filter(a => !['Tablet', 'Laptop', 'Furniture'].includes(a.category));
  
  const filteredAssets = otherAssets.filter(a =>
    a.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const exportAssets = () => {
    const content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Other Assets</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1>ZIMSTAT Other Assets</h1><p>Total Assets: ${otherAssets.length}</p>${'<table><thead><tr><th>Tag</th><th>Name</th><th>Category</th><th>Serial</th><th>Location</th><th>Status</th><th>Value</th></tr></thead><tbody>' + filteredAssets.map(a => `<tr><td>${a.tag}</td><td>${a.name}</td><td>${a.category}</td><td>${a.serial}</td><td>${a.location}</td><td>${a.status}</td><td>$${a.value?.toLocaleString() || 0}</td></tr>`).join('') + '</tbody></table>'}</body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    saveAs(blob, `Other_Assets_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Other assets exported');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Other Assets</h1><p style={{ color: '#6c757d' }}>Manage vehicles, AV equipment, and appliances</p></div>
        <button onClick={exportAssets} style={{ background: 'white', border: '1px solid #e9ecef', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiDownload /> Export</button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><FiSearch /> <input type="text" placeholder="Search assets..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, border: 'none', outline: 'none', padding: '8px' }} /></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}><th>Tag</th><th>Name</th><th>Category</th><th>Serial</th><th>Location</th><th>Status</th><th>Value</th><th>Actions</th></tr></thead>
            <tbody>{filteredAssets.map((a, idx) => <tr key={a.id} style={{ borderBottom: idx < filteredAssets.length - 1 ? '1px solid #e9ecef' : 'none' }}>
              <td style={{ padding: '16px' }}><code>{a.tag}</code></td><td>{a.name}</td><td>{a.category}</td><td><code>{a.serial}</code></td><td>{a.location}</td><td>{a.status}</td><td>${a.value?.toLocaleString() || 0}</td>
              <td><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}><FiEye /></button></td>
            </tr>)}</tbody>
           </table>
        </div>
      </div>
    </div>
  );
};

export default OtherAssets;