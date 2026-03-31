import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { FiFileText, FiDownload, FiCalendar, FiBox, FiFile, FiFilePlus, FiUsers, FiPrinter, FiCheckCircle, FiTool, FiBarChart2, FiPieChart, FiMonitor, FiTruck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Reports = () => {
  const { assets, staff, assignments, transfers, maintenance } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showStaffReportModal, setShowStaffReportModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('html');

  const formatOptions = [
    { id: 'html', label: 'HTML', icon: FiFile },
    { id: 'doc', label: 'Word', icon: FiFileText }
  ];

  const generateStaffReport = (staffMember, format = 'html') => {
    const staffAssets = assignments.filter(a => a.staffId === staffMember.id).map(a => assets.find(ass => ass.id === a.assetId)).filter(a => a);
    const totalValue = staffAssets.reduce((sum, a) => sum + (a?.value || 0), 0);
    
    let content = '';
    let fileName = `Staff_Report_${staffMember.name}_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Staff Report - ${staffMember.name}</title><style>body{font-family:'Inter',sans-serif;margin:40px}.header{text-align:center;margin-bottom:30px;border-bottom:2px solid #006847}.title{color:#006847;font-size:24px;font-weight:bold}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}.signature-line{border-top:1px solid #000;width:300px;margin-top:40px}</style></head><body><div class="header"><div class="title">ZIMSTAT Staff Asset Report</div><div>Generated: ${new Date().toLocaleString()}</div></div><h3>Staff Information</h3><table><tr><td><strong>Name:</strong></td><td>${staffMember.name}</td></tr><tr><td><strong>Position:</strong></td><td>${staffMember.position}</td></tr><tr><td><strong>Department:</strong></td><td>${staffMember.department}</td></tr><tr><td><strong>Location:</strong></td><td>${staffMember.location}</td></tr></table><h3>Assets Assigned (${staffAssets.length})</h3>${staffAssets.length === 0 ? '<p>No assets assigned.</p>' : `<table><thead><tr><th>Tag</th><th>Name</th><th>Serial</th><th>Value (USD)</th></tr></thead><tbody>${staffAssets.map(a => `<tr><td>${a.tag}</td><td>${a.name}</td><td>${a.serial}</td><td>$${a.value?.toLocaleString() || 0}</td></tr>`).join('')}</tbody></table><p><strong>Total Value:</strong> $${totalValue.toLocaleString()}</p>`}<div class="signature-line"></div><div>Authorized Signature</div><div style="margin-top:40px; text-align:center;">ZIMSTAT Asset Management System</div></body></html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Staff Report - ${staffMember.name}</title></head><body><h1 style="color:#006847">ZIMSTAT Staff Asset Report</h1><p>Generated: ${new Date().toLocaleString()}</p><h2>Staff Information</h2><p><strong>Name:</strong> ${staffMember.name}</p><p><strong>Position:</strong> ${staffMember.position}</p><p><strong>Department:</strong> ${staffMember.department}</p><p><strong>Location:</strong> ${staffMember.location}</p><h2>Assets Assigned (${staffAssets.length})</h2>${staffAssets.length === 0 ? '<p>No assets assigned.</p>' : `<table border="1" cellpadding="5"><thead><tr><th>Tag</th><th>Name</th><th>Serial</th><th>Value (USD)</th></tr></thead><tbody>${staffAssets.map(a => `<tr><td>${a.tag}</td><td>${a.name}</td><td>${a.serial}</td><td>$${a.value?.toLocaleString() || 0}</td></tr>`).join('')}</tbody></table><p><strong>Total Value:</strong> $${totalValue.toLocaleString()}</p>`}<div style="margin-top:40px;"><div style="border-top:1px solid #000; width:300px;"></div><div>Authorized Signature</div></div><p style="margin-top:40px;">ZIMSTAT Asset Management System</p></body></html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`Staff report generated as ${format.toUpperCase()}`);
    setShowStaffReportModal(false);
  };

  const generateInventoryReport = (format = 'html') => {
    const totalValue = assets.reduce((sum, a) => sum + (a.value || 0), 0);
    let content = '';
    let fileName = `Asset_Inventory_Report_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Asset Inventory Report</title><style>body{font-family:'Inter',sans-serif;margin:40px}.header{text-align:center;border-bottom:2px solid #006847}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><div class="header"><h1 style="color:#006847">ZIMSTAT Asset Inventory Report</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Assets: ${assets.length} | Total Value: $${totalValue.toLocaleString()}</p></div>${'<table><thead><tr><th>Tag</th><th>Name</th><th>Category</th><th>Serial</th><th>Location</th><th>Status</th><th>Value (USD)</th></tr></thead><tbody>' + assets.map(a => `<tr><td>${a.tag}</td><td>${a.name}</td><td>${a.category}</td><td>${a.serial}</td><td>${a.location}</td><td>${a.status}</td><td>$${a.value?.toLocaleString() || 0}</td></tr>`).join('') + '</tbody></table>'}<div style="margin-top:40px; text-align:center;">ZIMSTAT Asset Management System</div></body></html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Asset Inventory Report</title></head><body><h1 style="color:#006847">ZIMSTAT Asset Inventory Report</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Assets: ${assets.length} | Total Value: $${totalValue.toLocaleString()}</p><table border="1" cellpadding="5"><thead><tr><th>Tag</th><th>Name</th><th>Category</th><th>Serial</th><th>Location</th><th>Status</th><th>Value</th></tr></thead><tbody>${assets.map(a => `<tr><td>${a.tag}</td><td>${a.name}</td><td>${a.category}</td><td>${a.serial}</td><td>${a.location}</td><td>${a.status}</td><td>$${a.value?.toLocaleString() || 0}</td></tr>`).join('')}</tbody></table><p style="margin-top:40px;">ZIMSTAT Asset Management System</p></body></html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`Inventory report generated as ${format.toUpperCase()}`);
  };

  const generateAssignmentReport = (format = 'html') => {
    let content = '';
    let fileName = `Assignment_Report_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Assignment Report</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1 style="color:#006847">ZIMSTAT Asset Assignment Report</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Assignments: ${assignments.length}</p><table><thead><tr><th>Asset Tag</th><th>Asset Name</th><th>Assigned To</th><th>Department</th><th>Assigned Date</th></tr></thead><tbody>${assignments.map(a => {
        const asset = assets.find(ass => ass.id === a.assetId);
        const staffMember = staff.find(s => s.id === a.staffId);
        return `<tr><td>${asset?.tag || 'N/A'}</td><td>${asset?.name || 'N/A'}</td><td>${staffMember?.name || 'N/A'}</td><td>${staffMember?.department || 'N/A'}</td><td>${new Date(a.assignedDate).toLocaleDateString()}</td></tr>`;
      }).join('')}</tbody></table><div style="margin-top:40px; text-align:center;">ZIMSTAT Asset Management System</div></body></html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Assignment Report</title></head><body><h1 style="color:#006847">ZIMSTAT Asset Assignment Report</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Assignments: ${assignments.length}</p><table border="1" cellpadding="5"><thead><tr><th>Asset Tag</th><th>Asset Name</th><th>Assigned To</th><th>Department</th><th>Assigned Date</th></tr></thead><tbody>${assignments.map(a => {
        const asset = assets.find(ass => ass.id === a.assetId);
        const staffMember = staff.find(s => s.id === a.staffId);
        return `<tr><td>${asset?.tag || 'N/A'}</td><td>${asset?.name || 'N/A'}</td><td>${staffMember?.name || 'N/A'}</td><td>${staffMember?.department || 'N/A'}</td><td>${new Date(a.assignedDate).toLocaleDateString()}</td></tr>`;
      }).join('')}</tbody></table><p style="margin-top:40px;">ZIMSTAT Asset Management System</p></body></html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`Assignment report generated as ${format.toUpperCase()}`);
  };

  const generateMaintenanceReport = (format = 'html') => {
    let content = '';
    let fileName = `Maintenance_Report_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Maintenance Report</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1 style="color:#006847">ZIMSTAT Maintenance History Report</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Reports: ${maintenance.length}</p><table><thead><tr><th>Asset Tag</th><th>Issue Type</th><th>Severity</th><th>Status</th><th>Reported Date</th></tr></thead><tbody>${maintenance.map(m => {
        const asset = assets.find(a => a.id === m.assetId);
        return `<tr><td>${asset?.tag || 'N/A'}</td><td>${m.issueType}</td><td>${m.severity}</td><td>${m.status}</td><td>${new Date(m.reportedDate).toLocaleDateString()}</td></tr>`;
      }).join('')}</tbody></table><div style="margin-top:40px; text-align:center;">ZIMSTAT Asset Management System</div></body></html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Maintenance Report</title></head><body><h1 style="color:#006847">ZIMSTAT Maintenance History Report</h1><p>Generated: ${new Date().toLocaleString()}</p><p>Total Reports: ${maintenance.length}</p><table border="1" cellpadding="5"><thead><tr><th>Asset Tag</th><th>Issue Type</th><th>Severity</th><th>Status</th><th>Reported Date</th></tr></thead><tbody>${maintenance.map(m => {
        const asset = assets.find(a => a.id === m.assetId);
        return `<tr><td>${asset?.tag || 'N/A'}</td><td>${m.issueType}</td><td>${m.severity}</td><td>${m.status}</td><td>${new Date(m.reportedDate).toLocaleDateString()}</td></tr>`;
      }).join('')}</tbody></table><p style="margin-top:40px;">ZIMSTAT Asset Management System</p></body></html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`Maintenance report generated as ${format.toUpperCase()}`);
  };

  const generateCategorySummary = (format = 'html') => {
    const categories = {};
    assets.forEach(a => {
      if (!categories[a.category]) categories[a.category] = { total: 0, active: 0, stock: 0, repair: 0 };
      categories[a.category].total++;
      if (a.status === 'active') categories[a.category].active++;
      if (a.status === 'stock') categories[a.category].stock++;
      if (a.status === 'repair') categories[a.category].repair++;
    });
    
    let content = '';
    let fileName = `Category_Summary_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Category Summary</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1 style="color:#006847">ZIMSTAT Category Summary Report</h1><p>Generated: ${new Date().toLocaleString()}</p>${'效果<thead> <th>Category</th><th>Total</th><th>Active</th><th>In Stock</th><th>Under Repair</th> </thead><tbody>' + Object.entries(categories).map(([cat, data]) => ` <td>${cat}</td><td>${data.total}</td><td>${data.active}</td><td>${data.stock}</td><td>${data.repair}</td> `).join('') + '</tbody> effect'}<div style="margin-top:40px; text-align:center;">ZIMSTAT Asset Management System</div></body></html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Category Summary</title></head><body><h1 style="color:#006847">ZIMSTAT Category Summary Report</h1><p>Generated: ${new Date().toLocaleString()}</p><table border="1" cellpadding="5"><thead> <th>Category</th><th>Total</th><th>Active</th><th>In Stock</th><th>Under Repair</th> </thead><tbody>${Object.entries(categories).map(([cat, data]) => ` <td>${cat}</td><td>${data.total}</td><td>${data.active}</td><td>${data.stock}</td><td>${data.repair}</td> `).join('')}</tbody> effect<p style="margin-top:40px;">ZIMSTAT Asset Management System</p></body></html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`Category summary generated as ${format.toUpperCase()}`);
  };

  const reportTypes = [
    { id: 'inventory', name: 'Asset Inventory Report', icon: FiBox, description: 'Complete list of all assets', color: '#006847', action: generateInventoryReport },
    { id: 'staff', name: 'Staff Asset Report', icon: FiUsers, description: 'Generate report for individual staff member', color: '#FFC72C', action: () => setShowStaffReportModal(true) },
    { id: 'assignments', name: 'Assignment Report', icon: FiFileText, description: 'All asset assignments', color: '#DE3C1B', action: generateAssignmentReport },
    { id: 'maintenance', name: 'Maintenance Report', icon: FiTool, description: 'Maintenance history', color: '#2e7d32', action: generateMaintenanceReport },
    { id: 'category', name: 'Category Summary', icon: FiPieChart, description: 'Assets by category', color: '#9c27b0', action: generateCategorySummary }
  ];

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Reports Dashboard</h1>
        <p style={{ color: '#6c757d' }}>Generate and download comprehensive reports</p>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {formatOptions.map(format => {
          const Icon = format.icon;
          return (
            <button key={format.id} onClick={() => setSelectedFormat(format.id)} style={{
              padding: '8px 16px', borderRadius: '8px', background: selectedFormat === format.id ? '#006847' : '#f8f9fa',
              color: selectedFormat === format.id ? 'white' : '#1E2A3A', border: '1px solid #e9ecef', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px'
            }}><Icon size={14} /> {format.label}</button>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
        {reportTypes.map(report => {
          const Icon = report.icon;
          return (
            <div key={report.id} onClick={() => report.action(selectedFormat)} style={{
              background: 'white', borderRadius: '12px', padding: '20px', cursor: 'pointer',
              transition: 'all 0.3s ease', borderLeft: `4px solid ${report.color}`
            }} className="card-hover">
              <div><Icon size={32} style={{ color: report.color, marginBottom: '12px' }} /><h3>{report.name}</h3><p style={{ color: '#6c757d', fontSize: '13px' }}>{report.description}</p><button style={{ marginTop: '16px', background: report.color, color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' }}><FiDownload /> Generate {selectedFormat.toUpperCase()}</button></div>
            </div>
          );
        })}
      </div>

      {showStaffReportModal && (
        <div className="modal-overlay" onClick={() => setShowStaffReportModal(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <h3>Select Staff Member</h3>
            <select onChange={(e) => setSelectedStaff(staff.find(s => s.id === parseInt(e.target.value)))} style={{ width: '100%', padding: '10px', marginTop: '16px', border: '1px solid #ddd', borderRadius: '8px' }}>
              <option value="">Select a staff member</option>
              {staff.map(s => <option key={s.id} value={s.id}>{s.name} - {s.position}</option>)}
            </select>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => setShowStaffReportModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px' }}>Cancel</button>
              <button disabled={!selectedStaff} onClick={() => { generateStaffReport(selectedStaff, selectedFormat); }} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', opacity: selectedStaff ? 1 : 0.5 }}><FiDownload /> Generate Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;