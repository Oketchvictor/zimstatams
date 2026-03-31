import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  FiTool, FiSearch, FiDownload, FiPlus, FiEye, 
  FiCheckCircle, FiAlertCircle, FiClock, FiX,
  FiFlag, FiEdit, FiTrash2, FiSave
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Maintenance = () => {
  const { maintenance, assets, addMaintenance, updateAsset } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [reportData, setReportData] = useState({
    assetId: '',
    issueType: 'Hardware Fault',
    description: '',
    severity: 'Medium'
  });

  const issueTypes = ['Hardware Fault', 'Screen Damage', 'Battery Problem', 'Software Issue', 'Routine Maintenance', 'Other'];
  const severityLevels = ['Low', 'Medium', 'High', 'Critical'];

  const filteredMaintenance = maintenance.filter(m => {
    const asset = assets.find(a => a.id === m.assetId);
    return (asset?.tag?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            asset?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            m.issueType.toLowerCase().includes(searchQuery.toLowerCase()) ||
            m.status.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const getSeverityColor = (severity) => {
    const colors = {
      'Low': '#2e7d32',
      'Medium': '#ed6c02',
      'High': '#d32f2f',
      'Critical': '#c2185b'
    };
    return colors[severity] || '#6c757d';
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': '#ed6c02',
      'in_progress': '#006847',
      'completed': '#2e7d32'
    };
    return colors[status] || '#6c757d';
  };

  const handleReport = () => {
    if (!reportData.assetId || !reportData.description) {
      toast.warning('Please fill in all required fields');
      return;
    }
    addMaintenance(reportData);
    toast.success('Maintenance report submitted');
    setShowReportModal(false);
    setReportData({ assetId: '', issueType: 'Hardware Fault', description: '', severity: 'Medium' });
  };

  const exportMaintenanceReport = () => {
    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>Maintenance Report</title>
      <style>
        body { font-family: 'Inter', sans-serif; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #006847; }
        .title { color: #006847; font-size: 24px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
        th { background: #006847; color: white; }
        .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #999; }
      </style>
      </head>
      <body>
        <div class="header"><div class="title">Maintenance History Report</div><div>Total Reports: ${maintenance.length}</div><div>Generated: ${new Date().toLocaleString()}</div></div>
        <table><thead>60q<th>Asset Tag</th><th>Asset Name</th><th>Issue Type</th><th>Severity</th><th>Status</th><th>Reported Date</th><th>Description</th>60</thead>
        <tbody>${maintenance.map(m => {
          const asset = assets.find(a => a.id === m.assetId);
          return `<tr><td>${asset?.tag || 'N/A'}</td><td>${asset?.name || 'N/A'}</td><td>${m.issueType}</td><td>${m.severity}</td><td>${m.status}</td><td>${new Date(m.reportedDate).toLocaleDateString()}</td><td>${m.description}</td></tr>`;
        }).join('')}</tbody>
      60
        <div class="footer">ZIMSTAT Asset Management System</div>
      </body>
      </html>
    `;
    const blob = new Blob([reportHtml], { type: 'text/html' });
    saveAs(blob, `Maintenance_Report_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Maintenance report exported');
  };

  const stats = {
    total: maintenance.length,
    pending: maintenance.filter(m => m.status === 'pending').length,
    inProgress: maintenance.filter(m => m.status === 'in_progress').length,
    completed: maintenance.filter(m => m.status === 'completed').length
  };

  const StatCard = ({ icon: Icon, value, label, color }) => (
    <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: `4px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>{value}</div><div style={{ fontSize: '12px', color: '#6c757d' }}>{label}</div></div>
        <div style={{ background: `${color}10`, padding: '10px', borderRadius: '10px', color: color }}><Icon size={24} /></div>
      </div>
    </div>
  );

  return (
    <div style={{ animation: 'fadeInUp 0.5s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Maintenance Reports</h1><p style={{ color: '#6c757d' }}>Track and manage asset maintenance requests</p></div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={exportMaintenanceReport} style={{ background: 'white', border: '1px solid #e9ecef', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiDownload /> Export</button>
          <button onClick={() => setShowReportModal(true)} style={{ background: '#006847', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiPlus /> New Report</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <StatCard icon={FiTool} value={stats.total} label="Total Reports" color="#006847" />
        <StatCard icon={FiClock} value={stats.pending} label="Pending" color="#ed6c02" />
        <StatCard icon={FiFlag} value={stats.inProgress} label="In Progress" color="#006847" />
        <StatCard icon={FiCheckCircle} value={stats.completed} label="Completed" color="#2e7d32" />
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <FiSearch size={20} style={{ color: '#6c757d' }} />
          <input type="text" placeholder="Search by asset tag, name, or issue type..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, padding: '10px', border: 'none', outline: 'none', fontSize: '14px' }} />
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                <th style={{ padding: '16px', textAlign: 'left', color: '#6c757d', fontSize: '12px' }}>Asset Tag</th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#6c757d', fontSize: '12px' }}>Asset Name</th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#6c757d', fontSize: '12px' }}>Issue Type</th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#6c757d', fontSize: '12px' }}>Severity</th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#6c757d', fontSize: '12px' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#6c757d', fontSize: '12px' }}>Reported Date</th>
                <th style={{ padding: '16px', textAlign: 'left', color: '#6c757d', fontSize: '12px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMaintenance.map((report, idx) => {
                const asset = assets.find(a => a.id === report.assetId);
                return (
                  <tr key={report.id} style={{ borderBottom: idx < filteredMaintenance.length - 1 ? '1px solid #e9ecef' : 'none' }}>
                    <td style={{ padding: '16px' }}><code>{asset?.tag || 'N/A'}</code></td>
                    <td style={{ padding: '16px' }}>{asset?.name || 'N/A'}</td>
                    <td style={{ padding: '16px' }}>{report.issueType}</td>
                    <td style={{ padding: '16px' }}><span style={{ color: getSeverityColor(report.severity), fontWeight: 500 }}>{report.severity}</span></td>
                    <td style={{ padding: '16px' }}><span style={{ color: getStatusColor(report.status), fontWeight: 500 }}>{report.status.replace('_', ' ').toUpperCase()}</span></td>
                    <td style={{ padding: '16px' }}>{new Date(report.reportedDate).toLocaleDateString()}</td>
                    <td style={{ padding: '16px' }}>
                      <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}><FiEye size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredMaintenance.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>No maintenance reports found</div>}
      </div>

      {showReportModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowReportModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <h3>New Maintenance Report</h3>
            <div style={{ marginTop: '20px' }}>
              <select value={reportData.assetId} onChange={(e) => setReportData({...reportData, assetId: parseInt(e.target.value)})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '12px' }}>
                <option value="">Select Asset</option>
                {assets.filter(a => a.status !== 'repair').map(asset => <option key={asset.id} value={asset.id}>{asset.tag} - {asset.name}</option>)}
              </select>
              <select value={reportData.issueType} onChange={(e) => setReportData({...reportData, issueType: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '12px' }}>
                {issueTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <textarea value={reportData.description} onChange={(e) => setReportData({...reportData, description: e.target.value})} placeholder="Description of the issue..." style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', minHeight: '100px', marginBottom: '12px' }} />
              <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                {severityLevels.map(level => (
                  <button key={level} onClick={() => setReportData({...reportData, severity: level})} style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid #ddd', background: reportData.severity === level ? '#006847' : 'white', color: reportData.severity === level ? 'white' : '#1E2A3A', cursor: 'pointer' }}>{level}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button onClick={() => setShowReportModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
                <button onClick={handleReport} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}><FiSave /> Submit Report</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;