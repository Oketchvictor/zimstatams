import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  FiUserCheck, FiSearch, FiDownload, FiEye, FiCheckCircle, 
  FiAlertCircle, FiUsers, FiBox, FiPrinter, FiFileText, 
  FiX, FiSave, FiTrash2, FiEdit, FiRefreshCw, FiCalendar,
  FiClock, FiInfo, FiArrowRight
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Clearance = () => {
  const { assets, staff, assignments, transfers, maintenance, updateAsset, deleteAssignment, updateStaff } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showClearanceModal, setShowClearanceModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showStaffHistoryModal, setShowStaffHistoryModal] = useState(false);
  const [clearanceReport, setClearanceReport] = useState(null);
  const [exportFormat, setExportFormat] = useState('html');
  const [returnedItems, setReturnedItems] = useState({});
  const [processingClearance, setProcessingClearance] = useState(false);
  const [notes, setNotes] = useState('');

  const filteredStaff = staff.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.employeeId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStaffAssets = (staffMember) => {
    return assignments.filter(a => a.staffId === staffMember.id);
  };

  const getStaffAssetsCount = (staffMember) => {
    return getStaffAssets(staffMember).length;
  };

  const getStaffAssetsValue = (staffMember) => {
    const staffAssets = getStaffAssets(staffMember);
    let total = 0;
    staffAssets.forEach(assignment => {
      const asset = assets.find(a => a.id === assignment.assetId);
      if (asset && asset.value) total += asset.value;
    });
    return total;
  };

  const getStaffAssignmentDetails = (staffMember) => {
    const staffAssignments = assignments.filter(a => a.staffId === staffMember.id);
    return staffAssignments.map(assignment => {
      const asset = assets.find(a => a.id === assignment.assetId);
      return {
        ...assignment,
        assetDetails: asset,
        transfers: transfers.filter(t => t.assetId === assignment.assetId),
        maintenance: maintenance.filter(m => m.assetId === assignment.assetId)
      };
    });
  };

  const getStaffTransferHistory = (staffMember) => {
    const staffAssignments = assignments.filter(a => a.staffId === staffMember.id);
    const staffAssetIds = staffAssignments.map(a => a.assetId);
    return transfers.filter(t => staffAssetIds.includes(t.assetId));
  };

  const getStaffMaintenanceHistory = (staffMember) => {
    const staffAssignments = assignments.filter(a => a.staffId === staffMember.id);
    const staffAssetIds = staffAssignments.map(a => a.assetId);
    return maintenance.filter(m => staffAssetIds.includes(m.assetId));
  };

  const toggleAssetReturn = (assignmentId, isReturned) => {
    setReturnedItems(prev => ({
      ...prev,
      [assignmentId]: isReturned
    }));
  };

  const processClearance = async () => {
    if (!selectedStaff) return;
    
    const staffAssignments = assignments.filter(a => a.staffId === selectedStaff.id);
    const allReturned = staffAssignments.every(a => returnedItems[a.id] === true);
    
    if (!allReturned) {
      toast.warning('Please mark all assets as returned before processing clearance');
      return;
    }
    
    setProcessingClearance(true);
    
    try {
      for (const assignment of staffAssignments) {
        if (returnedItems[assignment.id]) {
          const asset = assets.find(a => a.id === assignment.assetId);
          if (asset) {
            updateAsset(asset.id, { 
              status: 'stock', 
              assignedTo: null,
              lastReturnedDate: new Date().toISOString(),
              returnNotes: notes
            });
          }
          deleteAssignment(assignment.id);
        }
      }
      
      updateStaff(selectedStaff.id, { 
        status: 'cleared',
        clearanceDate: new Date().toISOString(),
        clearanceNotes: notes,
        clearedBy: 'Admin Seovo'
      });
      
      toast.success(`${selectedStaff.name} has been cleared successfully. All assets marked as returned.`);
      setShowClearanceModal(false);
      setSelectedStaff(null);
      setReturnedItems({});
      setNotes('');
      
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      console.error('Error processing clearance:', error);
      toast.error('Failed to process clearance. Please try again.');
    } finally {
      setProcessingClearance(false);
    }
  };

  const handleClearance = (staffMember) => {
    setSelectedStaff(staffMember);
    const staffAssignments = assignments.filter(a => a.staffId === staffMember.id);
    const initialReturned = {};
    staffAssignments.forEach(a => {
      initialReturned[a.id] = false;
    });
    setReturnedItems(initialReturned);
    setNotes('');
    setShowClearanceModal(true);
  };

  const viewStaffHistory = (staffMember) => {
    setSelectedStaff(staffMember);
    setShowStaffHistoryModal(true);
  };

  const generateClearanceReport = (staffMember, format = 'html') => {
    const staffAssignments = getStaffAssignmentDetails(staffMember);
    const totalValue = getStaffAssetsValue(staffMember);
    const returnedCount = Object.values(returnedItems).filter(v => v === true).length;
    const pendingCount = staffAssignments.length - returnedCount;
    const transferHistory = getStaffTransferHistory(staffMember);
    const maintenanceHistory = getStaffMaintenanceHistory(staffMember);
    
    let content = '';
    let fileName = `Clearance_${staffMember.name}_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Staff Clearance Report - ${staffMember.name}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Inter', 'Segoe UI', Arial, sans-serif; margin: 40px; position: relative; background: white; }
          body::before { content: "ZIMSTAT"; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; font-weight: bold; color: rgba(0, 104, 71, 0.05); white-space: nowrap; pointer-events: none; z-index: 0; }
          .container { max-width: 1200px; margin: 0 auto; position: relative; z-index: 1; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #006847; padding-bottom: 20px; }
          .logo { font-size: 24px; font-weight: bold; color: #006847; }
          .title { font-size: 20px; font-weight: bold; color: #1E2A3A; margin-top: 10px; }
          .clearance-stamp { position: absolute; top: 100px; right: 80px; transform: rotate(-15deg); font-size: 32px; font-weight: bold; color: #DE3C1B; border: 4px solid #DE3C1B; padding: 10px 25px; border-radius: 15px; opacity: 0.8; }
          .section-title { font-size: 16px; font-weight: bold; color: #006847; margin: 20px 0 10px; padding-bottom: 5px; border-bottom: 2px solid #FFC72C; }
          .info-table, .assets-table, .history-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          .info-table td, .assets-table td, .history-table td { padding: 10px; border: 1px solid #e0e0e0; }
          .info-table td:first-child { font-weight: bold; width: 30%; background: #f8f9fa; }
          .assets-table th, .history-table th { background: #006847; color: white; padding: 10px; border: 1px solid #e0e0e0; text-align: left; }
          .returned-badge { background: #2e7d32; color: white; padding: 4px 8px; border-radius: 20px; font-size: 11px; display: inline-block; }
          .pending-badge { background: #ed6c02; color: white; padding: 4px 8px; border-radius: 20px; font-size: 11px; display: inline-block; }
          .signature-section { margin-top: 40px; display: flex; justify-content: space-between; gap: 40px; }
          .signature-box { flex: 1; text-align: center; }
          .signature-line { margin-top: 50px; border-top: 1px solid #000; width: 100%; }
          .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #999; padding-top: 20px; border-top: 1px solid #eee; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="clearance-stamp">CLEARED</div>
          <div class="header">
            <div class="logo">ZIMSTAT</div>
            <div class="title">Zimbabwe National Statistics Agency</div>
            <div style="font-size: 14px; color: #666;">Staff Clearance Certificate</div>
          </div>
          
          <div class="section-title">STAFF INFORMATION</div>
          <table class="info-table">
            <tbody>
              <tr><td><strong>Full Name</strong></td><td><strong>${staffMember.name}</strong></td></tr>
              <tr><td><strong>Employee ID</strong></td><td>${staffMember.employeeId || 'ZIM-' + staffMember.id}</td></tr>
              <tr><td><strong>Position</strong></td><td>${staffMember.position}</td></tr>
              <tr><td><strong>Department</strong></td><td>${staffMember.department}</td></tr>
              <tr><td><strong>Division</strong></td><td>${staffMember.division || 'N/A'}</td></tr>
              <tr><td><strong>Location</strong></td><td>${staffMember.location}</td></tr>
              <tr><td><strong>Clearance Date</strong></td><td>${new Date().toLocaleDateString()}</td></tr>
            </tbody>
          </table>
          
          <div class="section-title">CURRENT ASSETS IN POSSESSION</div>
          ${staffAssignments.length === 0 ? 
            '<p style="padding: 20px; text-align: center; background: #e8f5e9; border-radius: 8px;">✓ No assets currently assigned to this staff member.</p>' :
            `<table class="assets-table">
              <thead>
                <tr><th>Asset Tag</th><th>Asset Name</th><th>Serial Number</th><th>Category</th><th>Value (USD)</th><th>Assigned Date</th><th>Expected Return</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${staffAssignments.map(assignment => {
                  const asset = assignment.assetDetails;
                  const isReturned = returnedItems[assignment.id];
                  return `<tr>
                    <td>${asset?.tag || 'N/A'}</td>
                    <td>${asset?.name || 'N/A'}</td>
                    <td>${asset?.serial || 'N/A'}</td>
                    <td>${asset?.category || 'N/A'}</td>
                    <td>$${asset?.value?.toLocaleString() || '0'}</td>
                    <td>${new Date(assignment.assignedDate).toLocaleDateString()}</td>
                    <td>${assignment.expectedReturn ? new Date(assignment.expectedReturn).toLocaleDateString() : 'Not specified'}</td>
                    <td><span class="${isReturned ? 'returned-badge' : 'pending-badge'}">${isReturned ? 'RETURNED' : 'PENDING RETURN'}</span></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>`
          }
          
          <div class="section-title">ASSET TRANSFER HISTORY</div>
          ${transferHistory.length === 0 ? 
            '<p>No transfer records found for this staff member.</p>' :
            `<table class="history-table">
              <thead>
                <tr><th>Asset Tag</th><th>Asset Name</th><th>From Location</th><th>To Location</th><th>Transfer Date</th><th>Reason</th></tr>
              </thead>
              <tbody>
                ${transferHistory.map(transfer => {
                  const asset = assets.find(a => a.id === transfer.assetId);
                  return `<tr>
                    <td>${asset?.tag || 'N/A'}</td>
                    <td>${asset?.name || 'N/A'}</td>
                    <td>${transfer.fromLocation}</td>
                    <td>${transfer.toLocation}</td>
                    <td>${new Date(transfer.transferDate).toLocaleDateString()}</td>
                    <td>${transfer.reason || 'N/A'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>`
          }
          
          <div class="section-title">MAINTENANCE HISTORY</div>
          ${maintenanceHistory.length === 0 ? 
            '<p>No maintenance records found for this staff member.</p>' :
            `<table class="history-table">
              <thead>
                <tr><th>Asset Tag</th><th>Asset Name</th><th>Issue Type</th><th>Severity</th><th>Reported Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${maintenanceHistory.map(maintenanceItem => {
                  const asset = assets.find(a => a.id === maintenanceItem.assetId);
                  return `<tr>
                    <td>${asset?.tag || 'N/A'}</td>
                    <td>${asset?.name || 'N/A'}</td>
                    <td>${maintenanceItem.issueType}</td>
                    <td>${maintenanceItem.severity}</td>
                    <td>${new Date(maintenanceItem.reportedDate).toLocaleDateString()}</td>
                    <td>${maintenanceItem.status}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>`
          }
          
          <div class="section-title">ASSETS SUMMARY</div>
          <table class="info-table">
            <tbody>
              <tr><td><strong>Total Assets Assigned</strong></td><td><strong>${staffAssignments.length}</strong></td></tr>
              <tr><td><strong>Total Asset Value (USD)</strong></td><td><strong>$${totalValue.toLocaleString()}</strong></td></tr>
              <tr><td><strong>Assets Returned</strong></td><td><strong>${returnedCount}</strong></td></tr>
              <tr><td><strong>Assets Pending Return</strong></td><td><strong>${pendingCount}</strong></td></tr>
              <tr><td><strong>Total Transfers</strong></td><td><strong>${transferHistory.length}</strong></td></tr>
              <tr><td><strong>Total Maintenance Reports</strong></td><td><strong>${maintenanceHistory.length}</strong></td></tr>
            </tbody>
          </table>
          
          <div class="signature-section">
            <div class="signature-box"><div class="signature-line"></div><div>Stores Officer Signature</div><div>Admin ZIMSTAT</div></div>
            <div class="signature-box"><div class="signature-line"></div><div>Staff Signature</div><div>${staffMember.name}</div></div>
            <div class="signature-box"><div class="signature-line"></div><div>HR Representative</div><div>_________________</div></div>
          </div>
          
          <div class="footer">
            <p>This clearance certificate confirms that the above-named staff member has been cleared from asset responsibilities.</p>
            <p>Generated: ${new Date().toLocaleString()} | ZIMSTAT Asset Management System</p>
          </div>
        </div>
      </body>
      </html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>Staff Clearance Report - ${staffMember.name}</title></head>
      <body>
        <h1>ZIMSTAT Staff Clearance Report</h1>
        <h2>Staff Information</h2>
        <p><strong>Name:</strong> ${staffMember.name}</p>
        <p><strong>Position:</strong> ${staffMember.position}</p>
        <p><strong>Department:</strong> ${staffMember.department}</p>
        <p><strong>Location:</strong> ${staffMember.location}</p>
        <p><strong>Clearance Date:</strong> ${new Date().toLocaleDateString()}</p>
        <h2>Assets Assigned (${staffAssignments.length})</h2>
        ${staffAssignments.map(a => `<p><strong>${a.assetDetails?.tag}:</strong> ${a.assetDetails?.name} - Value: $${a.assetDetails?.value?.toLocaleString() || 0}<br/>Assigned: ${new Date(a.assignedDate).toLocaleDateString()}<br/>Expected Return: ${a.expectedReturn ? new Date(a.expectedReturn).toLocaleDateString() : 'Not specified'}<br/>Status: ${returnedItems[a.id] ? 'RETURNED' : 'PENDING'}</p>`).join('')}
        <p><strong>Total Value:</strong> $${totalValue.toLocaleString()}</p>
        <p>Returned: ${returnedCount} | Pending: ${pendingCount}</p>
        <p>Transfers: ${transferHistory.length} | Maintenance: ${maintenanceHistory.length}</p>
      </body>
      </html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    
    setClearanceReport({ staffMember, staffAssignments, totalValue, returnedCount, pendingCount, transferHistory, maintenanceHistory });
    setShowReportModal(true);
    toast.success(`Clearance report generated as ${format.toUpperCase()}`);
  };

  const exportAllClearance = (format = 'html') => {
    let content = '';
    let fileName = `All_Clearance_Reports_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>All Clearance Reports</title>
      <style>body{font-family:'Inter',sans-serif;margin:40px}.staff-card{background:#f8f9fa;margin:20px 0;padding:20px;border-radius:12px;border-left:4px solid #006847}</style>
      </head>
      <body>
        <h1>ZIMSTAT Staff Clearance Reports</h1>
        <p>Generated: ${new Date().toLocaleString()}</p>
        <p>Total Staff: ${staff.length}</p>
        ${staff.map(s => {
          const staffAssets = getStaffAssets(s);
          const totalValue = getStaffAssetsValue(s);
          return `<div class="staff-card">
            <h3>${s.name} - ${s.position}</h3>
            <p><strong>Department:</strong> ${s.department} | <strong>Location:</strong> ${s.location}</p>
            <p><strong>Assets:</strong> ${staffAssets.length} | <strong>Total Value:</strong> $${totalValue.toLocaleString()}</p>
            <p><strong>Status:</strong> ${staffAssets.length === 0 ? 'CLEARED' : 'PENDING'}</p>
          </div>`;
        }).join('')}
      </body>
      </html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>All Clearance Reports</title></head>
      <body>
        <h1>ZIMSTAT Staff Clearance Reports</h1>
        <p>Generated: ${new Date().toLocaleString()}</p>
        ${staff.map(s => {
          const staffAssets = getStaffAssets(s);
          const totalValue = getStaffAssetsValue(s);
          return `<div>
            <h3>${s.name} - ${s.position}</h3>
            <p>Department: ${s.department} | Location: ${s.location}</p>
            <p>Assets: ${staffAssets.length} | Total Value: $${totalValue.toLocaleString()}</p>
            <p>Status: ${staffAssets.length === 0 ? 'CLEARED' : 'PENDING'}</p>
          </div>`;
        }).join('')}
      </body>
      </html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`All clearance reports exported as ${format.toUpperCase()}`);
  };

  const stats = {
    total: staff.length,
    withAssets: staff.filter(s => getStaffAssetsCount(s) > 0).length,
    cleared: staff.filter(s => getStaffAssetsCount(s) === 0 && s.status === 'cleared').length,
    pending: staff.filter(s => getStaffAssetsCount(s) > 0).length
  };

  const StatCard = ({ icon: Icon, value, label, color }) => (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${color}`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>{value}</div>
          <div style={{ fontSize: '12px', color: '#6c757d' }}>{label}</div>
        </div>
        <div style={{ background: `${color}10`, padding: '10px', borderRadius: '10px', color: color }}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ animation: 'fadeInUp 0.5s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Staff Clearance</h1>
          <p style={{ color: '#6c757d', fontSize: '14px' }}>Process staff clearance by marking returned assets</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <select onChange={(e) => exportAllClearance(e.target.value)} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px', background: 'white' }}>
            <option value="html">Export All as HTML</option>
            <option value="doc">Export All as Word</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <StatCard icon={FiUsers} value={stats.total} label="Total Staff" color="#006847" />
        <StatCard icon={FiUserCheck} value={stats.cleared} label="Cleared" color="#2e7d32" />
        <StatCard icon={FiBox} value={stats.withAssets} label="Has Assets" color="#FFC72C" />
        <StatCard icon={FiAlertCircle} value={stats.pending} label="Pending Clearance" color="#DE3C1B" />
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <FiSearch size={20} style={{ color: '#6c757d' }} />
          <input type="text" placeholder="Search by name, employee ID, or department..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, padding: '10px', border: 'none', outline: 'none', fontSize: '14px' }} />
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                <th style={{ padding: '16px', textAlign: 'left' }}>Staff Name</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Position</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Department</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Assets</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Total Value</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStaff.map((staffMember, idx) => {
                const assetsCount = getStaffAssetsCount(staffMember);
                const totalValue = getStaffAssetsValue(staffMember);
                const isCleared = staffMember.status === 'cleared' || assetsCount === 0;
                return (
                  <tr key={staffMember.id} style={{ borderBottom: idx < filteredStaff.length - 1 ? '1px solid #e9ecef' : 'none' }}>
                    <td style={{ padding: '16px', fontWeight: '500' }}>{staffMember.name}</td>
                    <td style={{ padding: '16px' }}>{staffMember.position}</td>
                    <td style={{ padding: '16px' }}>{staffMember.department}</td>
                    <td style={{ padding: '16px' }}>{assetsCount}</td>
                    <td style={{ padding: '16px' }}>${totalValue.toLocaleString()}</td>
                    <td style={{ padding: '16px' }}>
                      {isCleared ? (
                        <span style={{ color: '#2e7d32', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <FiCheckCircle size={14} /> Cleared
                        </span>
                      ) : (
                        <span style={{ color: '#ef6c00', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <FiAlertCircle size={14} /> Pending Clearance
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button onClick={() => viewStaffHistory(staffMember)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }} title="View History"><FiEye size={16} /></button>
                        {!isCleared && (
                          <>
                            <select onChange={(e) => generateClearanceReport(staffMember, e.target.value)} style={{ padding: '4px 8px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '11px' }}>
                              <option value="html">HTML</option>
                              <option value="doc">Word</option>
                            </select>
                            <button onClick={() => handleClearance(staffMember)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }} title="Process Clearance"><FiCheckCircle size={16} /></button>
                            <button onClick={() => generateClearanceReport(staffMember, 'html')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FFC72C' }} title="Generate Report"><FiPrinter size={16} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredStaff.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>No staff members found</div>}
      </div>

      {/* Staff History Modal */}
      {showStaffHistoryModal && selectedStaff && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }} onClick={() => setShowStaffHistoryModal(false)}>
          <div style={{ background: 'white', borderRadius: '20px', width: '90%', maxWidth: '900px', maxHeight: '85vh', overflowY: 'auto', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ color: '#006847' }}>Staff Asset History - {selectedStaff.name}</h2>
              <button onClick={() => setShowStaffHistoryModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
            </div>
            
            <div style={{ marginBottom: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '12px' }}>
              <p><strong>Position:</strong> {selectedStaff.position}</p>
              <p><strong>Department:</strong> {selectedStaff.department}</p>
              <p><strong>Location:</strong> {selectedStaff.location}</p>
              <p><strong>Employee ID:</strong> {selectedStaff.employeeId || 'N/A'}</p>
            </div>
            
            <h3 style={{ marginBottom: '12px' }}>Current Assets ({getStaffAssetsCount(selectedStaff)})</h3>
            {getStaffAssetsCount(selectedStaff) === 0 ? (
              <p>No assets currently assigned.</p>
            ) : (
              <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                      <th style={{ padding: '10px' }}>Asset Tag</th>
                      <th style={{ padding: '10px' }}>Asset Name</th>
                      <th style={{ padding: '10px' }}>Serial</th>
                      <th style={{ padding: '10px' }}>Assigned Date</th>
                      <th style={{ padding: '10px' }}>Expected Return</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.filter(a => a.staffId === selectedStaff.id).map(assignment => {
                      const asset = assets.find(a => a.id === assignment.assetId);
                      return (
                        <tr key={assignment.id} style={{ borderBottom: '1px solid #e9ecef' }}>
                          <td style={{ padding: '10px' }}><code>{asset?.tag}</code></td>
                          <td style={{ padding: '10px' }}>{asset?.name}</td>
                          <td style={{ padding: '10px' }}><code>{asset?.serial}</code></td>
                          <td style={{ padding: '10px' }}>{new Date(assignment.assignedDate).toLocaleDateString()}</td>
                          <td style={{ padding: '10px' }}>{assignment.expectedReturn ? new Date(assignment.expectedReturn).toLocaleDateString() : 'Not specified'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            
            <h3 style={{ marginBottom: '12px' }}>Transfer History ({getStaffTransferHistory(selectedStaff).length})</h3>
            {getStaffTransferHistory(selectedStaff).length === 0 ? (
              <p>No transfer records found.</p>
            ) : (
              <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                      <th style={{ padding: '10px' }}>Asset</th>
                      <th style={{ padding: '10px' }}>From</th>
                      <th style={{ padding: '10px' }}>To</th>
                      <th style={{ padding: '10px' }}>Date</th>
                      <th style={{ padding: '10px' }}>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getStaffTransferHistory(selectedStaff).map(transfer => {
                      const asset = assets.find(a => a.id === transfer.assetId);
                      return (
                        <tr key={transfer.id} style={{ borderBottom: '1px solid #e9ecef' }}>
                          <td style={{ padding: '10px' }}>{asset?.tag} - {asset?.name}</td>
                          <td style={{ padding: '10px' }}>{transfer.fromLocation}</td>
                          <td style={{ padding: '10px' }}>{transfer.toLocation}</td>
                          <td style={{ padding: '10px' }}>{new Date(transfer.transferDate).toLocaleDateString()}</td>
                          <td style={{ padding: '10px' }}>{transfer.reason || 'N/A'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            
            <h3 style={{ marginBottom: '12px' }}>Maintenance History ({getStaffMaintenanceHistory(selectedStaff).length})</h3>
            {getStaffMaintenanceHistory(selectedStaff).length === 0 ? (
              <p>No maintenance records found.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                      <th style={{ padding: '10px' }}>Asset</th>
                      <th style={{ padding: '10px' }}>Issue Type</th>
                      <th style={{ padding: '10px' }}>Severity</th>
                      <th style={{ padding: '10px' }}>Reported Date</th>
                      <th style={{ padding: '10px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getStaffMaintenanceHistory(selectedStaff).map(maintenanceItem => {
                      const asset = assets.find(a => a.id === maintenanceItem.assetId);
                      return (
                        <tr key={maintenanceItem.id} style={{ borderBottom: '1px solid #e9ecef' }}>
                          <td style={{ padding: '10px' }}>{asset?.tag} - {asset?.name}   </td>
                          <td style={{ padding: '10px' }}>{maintenanceItem.issueType}   </td>
                          <td style={{ padding: '10px' }}>{maintenanceItem.severity}   </td>
                          <td style={{ padding: '10px' }}>{new Date(maintenanceItem.reportedDate).toLocaleDateString()}   </td>
                          <td style={{ padding: '10px' }}>{maintenanceItem.status}   </td>
                         </tr>
                      );
                    })}
                  </tbody>
                 </table>
              </div>
            )}
            
            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowStaffHistoryModal(false)} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px' }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Clearance Modal with Checkboxes */}
      {showClearanceModal && selectedStaff && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }} onClick={() => setShowClearanceModal(false)}>
          <div style={{ background: 'white', borderRadius: '20px', width: '90%', maxWidth: '800px', maxHeight: '85vh', overflowY: 'auto', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ color: '#006847', margin: 0 }}>Staff Clearance Process</h2>
                <p style={{ color: '#6c757d', margin: '5px 0 0 0' }}>Mark all assets that have been returned</p>
              </div>
              <button onClick={() => setShowClearanceModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
            </div>
            
            <div style={{ marginBottom: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '12px' }}>
              <h3 style={{ margin: 0, color: '#1E2A3A' }}>{selectedStaff.name}</h3>
              <p style={{ margin: '5px 0 0 0', color: '#6c757d' }}>{selectedStaff.position} - {selectedStaff.department}</p>
            </div>
            
            <h4 style={{ marginBottom: '12px' }}>Assets to Return ({assignments.filter(a => a.staffId === selectedStaff.id).length})</h4>
            <div style={{ border: '1px solid #e9ecef', borderRadius: '12px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                    <th style={{ padding: '12px', textAlign: 'left', width: '50px' }}>Returned?</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Asset Tag</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Asset Name</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Serial</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Assigned Date</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Expected Return</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Value (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.filter(a => a.staffId === selectedStaff.id).map(assignment => {
                    const asset = assets.find(a => a.id === assignment.assetId);
                    return (
                      <tr key={assignment.id} style={{ borderBottom: '1px solid #e9ecef' }}>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <input type="checkbox" checked={returnedItems[assignment.id] || false} onChange={(e) => toggleAssetReturn(assignment.id, e.target.checked)} style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#006847' }} />
                        </td>
                        <td style={{ padding: '12px' }}><code>{asset?.tag || 'N/A'}</code></td>
                        <td style={{ padding: '12px' }}>{asset?.name || 'N/A'}</td>
                        <td style={{ padding: '12px' }}><code>{asset?.serial || 'N/A'}</code></td>
                        <td style={{ padding: '12px' }}>{new Date(assignment.assignedDate).toLocaleDateString()}</td>
                        <td style={{ padding: '12px' }}>{assignment.expectedReturn ? new Date(assignment.expectedReturn).toLocaleDateString() : 'Not specified'}</td>
                        <td style={{ padding: '12px' }}>${asset?.value?.toLocaleString() || 0}</td>
                       </tr>
                    );
                  })}
                </tbody>
               </table>
            </div>
            
            <div style={{ marginTop: '20px', padding: '16px', background: '#f8f9fa', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '10px' }}>
                <span><strong>Total Assets:</strong> {assignments.filter(a => a.staffId === selectedStaff.id).length}</span>
                <span><strong>Returned:</strong> <span style={{ color: '#2e7d32' }}>{Object.values(returnedItems).filter(v => v === true).length}</span></span>
                <span><strong>Pending:</strong> <span style={{ color: '#ed6c02' }}>{assignments.filter(a => a.staffId === selectedStaff.id).length - Object.values(returnedItems).filter(v => v === true).length}</span></span>
              </div>
              <div style={{ height: '8px', background: '#e9ecef', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${(Object.values(returnedItems).filter(v => v === true).length / assignments.filter(a => a.staffId === selectedStaff.id).length) * 100}%`, height: '100%', background: '#006847', transition: 'width 0.3s' }}></div>
              </div>
            </div>
            
            <div style={{ marginTop: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Clearance Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Enter any additional notes about the clearance process..." style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', minHeight: '80px', resize: 'vertical' }} />
            </div>
            
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => setShowClearanceModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={processClearance} disabled={assignments.filter(a => a.staffId === selectedStaff.id).length !== Object.values(returnedItems).filter(v => v === true).length || processingClearance} style={{
                padding: '10px 20px',
                background: '#006847',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: assignments.filter(a => a.staffId === selectedStaff.id).length === Object.values(returnedItems).filter(v => v === true).length ? 'pointer' : 'not-allowed',
                opacity: assignments.filter(a => a.staffId === selectedStaff.id).length === Object.values(returnedItems).filter(v => v === true).length ? 1 : 0.5,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <FiCheckCircle size={16} /> {processingClearance ? 'Processing...' : 'Complete Clearance'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && clearanceReport && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }} onClick={() => setShowReportModal(false)}>
          <div style={{ background: 'white', borderRadius: '20px', width: '90%', maxWidth: '500px', padding: '24px' }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <FiFileText size={48} style={{ color: '#006847' }} />
              <h3>Clearance Report Generated</h3>
              <p>Report for {clearanceReport.staffMember.name}</p>
            </div>
            <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '12px', marginBottom: '20px' }}>
              <div><strong>Assets:</strong> {clearanceReport.staffAssignments?.length || 0}</div>
              <div><strong>Total Value:</strong> ${clearanceReport.totalValue?.toLocaleString() || 0}</div>
              <div><strong>Returned:</strong> {clearanceReport.returnedCount || 0}</div>
              <div><strong>Pending:</strong> {clearanceReport.pendingCount || 0}</div>
              <div><strong>Transfers:</strong> {clearanceReport.transferHistory?.length || 0}</div>
              <div><strong>Maintenance:</strong> {clearanceReport.maintenanceHistory?.length || 0}</div>
              <div><strong>Generated:</strong> {new Date().toLocaleString()}</div>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={() => setShowReportModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px' }}>Close</button>
              <button onClick={() => { generateClearanceReport(clearanceReport.staffMember, exportFormat); setShowReportModal(false); }} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px' }}><FiDownload /> Download Again</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clearance;