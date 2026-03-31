import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { FiHome, FiSearch, FiDownload, FiEye } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Furniture = () => {
  const { assets } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const furniture = assets.filter(a => a.category === 'Furniture');
  
  const filteredFurniture = furniture.filter(f =>
    f.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const exportFurniture = () => {
    const content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Furniture Inventory</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1>ZIMSTAT Furniture Inventory</h1><p>Total Items: ${furniture.length}</p>${'<table><thead><tr><th>Tag</th><th>Name</th><th>Location</th><th>Condition</th><th>Value</th></tr></thead><tbody>' + filteredFurniture.map(f => `<tr><td>${f.tag}</td><td>${f.name}</td><td>${f.location}</td><td>${f.condition}</td><td>$${f.value?.toLocaleString() || 0}</td></tr>`).join('') + '</tbody></table>'}</body></html>`;
    const blob = new Blob([content], { type: 'text/html' });
    saveAs(blob, `Furniture_Inventory_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Furniture inventory exported');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Furniture</h1><p style={{ color: '#6c757d' }}>Manage office furniture assets</p></div>
        <button onClick={exportFurniture} style={{ background: 'white', border: '1px solid #e9ecef', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiDownload /> Export</button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><FiSearch /> <input type="text" placeholder="Search furniture..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, border: 'none', outline: 'none', padding: '8px' }} /></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}><th>Tag</th><th>Name</th><th>Location</th><th>Condition</th><th>Value (USD)</th><th>Actions</th></tr></thead>
            <tbody>{filteredFurniture.map((f, idx) => <tr key={f.id} style={{ borderBottom: idx < filteredFurniture.length - 1 ? '1px solid #e9ecef' : 'none' }}>
              <td style={{ padding: '16px' }}><code>{f.tag}</code></td><td>{f.name}</td><td>{f.location}</td><td>{f.condition}</td><td>${f.value?.toLocaleString() || 0}</td>
              <td><button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}><FiEye /></button></td>
            </tr>)}</tbody>
           </table>
        </div>
      </div>
    </div>
  );
};

export default Furniture;