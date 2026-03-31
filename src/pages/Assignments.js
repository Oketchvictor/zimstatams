import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  FiUserCheck, FiSearch, FiDownload, FiEye, FiPlus, 
  FiCheckCircle, FiMail, FiPrinter, FiX, FiFileText
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Assignments = () => {
  const { assets, staff, assignments, addAssignment } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [signature, setSignature] = useState('');

  const availableAssets = assets.filter(a => a.status === 'stock');
  
  const filteredAssignments = assignments.filter(a => {
    const asset = assets.find(ass => ass.id === a.assetId);
    const staffMember = staff.find(s => s.id === a.staffId);
    return (asset?.tag?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            asset?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            staffMember?.name?.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const handleAssign = () => {
    if (!selectedAsset || !selectedStaff) {
      toast.warning('Please select both asset and staff member');
      return;
    }
    if (!signature) {
      toast.warning('Please provide signature confirmation');
      return;
    }
    
    addAssignment({
      assetId: selectedAsset.id,
      staffId: selectedStaff.id,
      notes: '',
      signature: signature
    });
    toast.success(`Asset assigned to ${selectedStaff.name}`);
    setShowAssignModal(false);
    setSelectedAsset(null);
    setSelectedStaff(null);
    setSignature('');
  };

  const handleViewDetails = (assignment) => {
    setSelectedAssignment(assignment);
    setShowViewModal(true);
  };

  const handleSendReminder = (assignment) => {
    const asset = assets.find(a => a.id === assignment.assetId);
    const staffMember = staff.find(s => s.id === assignment.staffId);
    toast.info(`Reminder sent to ${staffMember?.name} about ${asset?.tag} - ${asset?.name}`);
  };

  const handlePrintAssignment = (assignment) => {
    const asset = assets.find(a => a.id === assignment.assetId);
    const staffMember = staff.find(s => s.id === assignment.staffId);
    
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head><title>Assignment Details</title>
      <style>
        body { font-family: 'Inter', sans-serif; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #006847; }
        .title { color: #006847; font-size: 24px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        td { padding: 10px; border: 1px solid #ddd; }
        td:first-child { font-weight: bold; width: 30%; background: #f8f9fa; }
        .signature { margin-top: 40px; }
        .signature-line { border-top: 1px solid #000; width: 300px; margin-top: 40px; }
        .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #999; }
      </style>
      </head>
      <body>
        <div class="header"><div class="title">ZIMSTAT Asset Assignment Details</div><div>Generated: ${new Date().toLocaleString()}</div></div>
        <h3>Asset Information</h3>
        <table>${'<tr><td>Asset Tag</td><td>' + (asset?.tag || 'N/A') + '</td></tr><tr><td>Asset Name</td><td>' + (asset?.name || 'N/A') + '</td></tr><tr><td>Serial Number</td><td>' + (asset?.serial || 'N/A') + '</td></tr><tr><td>Value</td><td>$' + (asset?.value?.toLocaleString() || 0) + '</td></tr>'}</table>
        <h3>Staff Information</h3>
        <table>${'<tr><td>Staff Name</td><td>' + (staffMember?.name || 'N/A') + '</td></tr><tr><td>Position</td><td>' + (staffMember?.position || 'N/A') + '</td></tr><tr><td>Department</td><td>' + (staffMember?.department || 'N/A') + '</td></tr><tr><td>Location</td><td>' + (staffMember?.location || 'N/A') + '</td></tr>'}</table>
        <h3>Assignment Details</h3>
        <table>${'<tr><td>Assignment Date</td><td>' + new Date(assignment.assignedDate).toLocaleDateString() + '</td></tr><tr><td>Signature</td><td>' + assignment.signature + '</td></tr>'}</table>
        <div class="signature"><div class="signature-line"></div><div>Authorized Signature</div></div>
        <div class="footer">ZIMSTAT Asset Management System</div>
      </body>
      </html>
    `;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
    toast.success('Print window opened');
  };

  const downloadAssignment = (assignment, format = 'html') => {
    const asset = assets.find(a => a.id === assignment.assetId);
    const staffMember = staff.find(s => s.id === assignment.staffId);
    
    let content = '';
    let fileName = `Assignment_${asset?.tag}_${staffMember?.name}_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Assignment Details</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}td{padding:10px;border:1px solid #ddd}td:first-child{background:#f8f9fa}</style></head><body><h1 style="color:#006847">ZIMSTAT Asset Assignment Details</h1><p>Generated: ${new Date().toLocaleString()}</p><h2>Asset Information</h2><table><tr><td>Asset Tag</td><td>${asset?.tag || 'N/A'}</td></tr><tr><td>Asset Name</td><td>${asset?.name || 'N/A'}</td></tr><tr><td>Serial Number</td><td>${asset?.serial || 'N/A'}</td></tr><tr><td>Value</td><td>$${asset?.value?.toLocaleString() || 0}</td></tr></table><h2>Staff Information</h2><table><tr><td>Staff Name</td><td>${staffMember?.name || 'N/A'}</td></tr><tr><td>Position</td><td>${staffMember?.position || 'N/A'}</td></tr><tr><td>Department</td><td>${staffMember?.department || 'N/A'}</td></tr><tr><td>Location</td><td>${staffMember?.location || 'N/A'}</td></tr></table><h2>Assignment Details</h2><table><tr><td>Assignment Date</td><td>${new Date(assignment.assignedDate).toLocaleDateString()}</td></tr><tr><td>Signature</td><td>${assignment.signature}</td></tr></table><div style="margin-top:40px; text-align:center; font-size:10px; color:#999;">ZIMSTAT Asset Management System</div></body></html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Assignment Details</title></head><body><h1 style="color:#006847">ZIMSTAT Asset Assignment Details</h1><p>Generated: ${new Date().toLocaleString()}</p><h2>Asset Information</h2><p><strong>Asset Tag:</strong> ${asset?.tag || 'N/A'}</p><p><strong>Asset Name:</strong> ${asset?.name || 'N/A'}</p><p><strong>Serial Number:</strong> ${asset?.serial || 'N/A'}</p><p><strong>Value:</strong> $${asset?.value?.toLocaleString() || 0}</p><h2>Staff Information</h2><p><strong>Staff Name:</strong> ${staffMember?.name || 'N/A'}</p><p><strong>Position:</strong> ${staffMember?.position || 'N/A'}</p><p><strong>Department:</strong> ${staffMember?.department || 'N/A'}</p><p><strong>Location:</strong> ${staffMember?.location || 'N/A'}</p><h2>Assignment Details</h2><p><strong>Assignment Date:</strong> ${new Date(assignment.assignedDate).toLocaleDateString()}</p><p><strong>Signature:</strong> ${assignment.signature}</p><p style="margin-top:40px; text-align:center;">ZIMSTAT Asset Management System</p></body></html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`Assignment downloaded as ${format.toUpperCase()}`);
  };

  const exportAssignments = (format = 'html') => {
    let content = '';
    let fileName = `Asset_Assignments_${new Date().toISOString().slice(0,10)}`;
    
    if (format === 'html') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Asset Assignments</title><style>body{font-family:'Inter',sans-serif;margin:40px}table{width:100%;border-collapse:collapse}th,td{padding:10px;border:1px solid #ddd}th{background:#006847;color:white}</style></head><body><h1 style="color:#006847">ZIMSTAT Asset Assignments Report</h1><p>Total Assignments: ${assignments.length}</p><p>Generated: ${new Date().toLocaleString()}</p><table><thead><tr><th>Asset Tag</th><th>Asset Name</th><th>Assigned To</th><th>Department</th><th>Date</th></tr></thead><tbody>${assignments.map(a => {
        const asset = assets.find(ass => ass.id === a.assetId);
        const staffMember = staff.find(s => s.id === a.staffId);
        return `<tr><td>${asset?.tag || 'N/A'}</td><td>${asset?.name || 'N/A'}</td><td>${staffMember?.name || 'N/A'}</td><td>${staffMember?.department || 'N/A'}</td><td>${new Date(a.assignedDate).toLocaleDateString()}</td></tr>`;
      }).join('')}</tbody></table><div style="margin-top:40px; text-align:center; font-size:10px; color:#999;">ZIMSTAT Asset Management System</div></body></html>`;
      fileName += '.html';
    } else if (format === 'doc') {
      content = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Asset Assignments</title></head><body><h1 style="color:#006847">ZIMSTAT Asset Assignments Report</h1><p>Total Assignments: ${assignments.length}</p><p>Generated: ${new Date().toLocaleString()}</p><table border="1" cellpadding="5"><tr><th>Asset Tag</th><th>Asset Name</th><th>Assigned To</th><th>Department</th><th>Date</th></tr>${assignments.map(a => {
        const asset = assets.find(ass => ass.id === a.assetId);
        const staffMember = staff.find(s => s.id === a.staffId);
        return `<tr><td>${asset?.tag || 'N/A'}</td><td>${asset?.name || 'N/A'}</td><td>${staffMember?.name || 'N/A'}</td><td>${staffMember?.department || 'N/A'}</td><td>${new Date(a.assignedDate).toLocaleDateString()}</td></tr>`;
      }).join('')}</table><p style="margin-top:40px; text-align:center;">ZIMSTAT Asset Management System</p></body></html>`;
      fileName += '.doc';
    }
    
    const blob = new Blob([content], { type: format === 'doc' ? 'application/msword' : 'text/html' });
    saveAs(blob, fileName);
    toast.success(`Assignments exported as ${format.toUpperCase()}`);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Asset Assignments</h1><p style={{ color: '#6c757d' }}>Assign assets to staff members</p></div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <select onChange={(e) => exportAssignments(e.target.value)} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px', background: 'white' }}>
            <option value="html">Export as HTML</option>
            <option value="doc">Export as Word</option>
          </select>
          <button onClick={() => setShowAssignModal(true)} style={{ background: '#006847', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}><FiPlus /> New Assignment</button>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><FiSearch size={20} style={{ color: '#6c757d' }} /> <input type="text" placeholder="Search assignments by asset tag, name, or staff..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, border: 'none', outline: 'none', padding: '8px', fontSize: '14px' }} /></div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                <th style={{ padding: '16px', textAlign: 'left' }}>Asset Tag</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Asset Name</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Assigned To</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Department</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Assigned Date</th>
                <th style={{ padding: '16px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssignments.map((a, idx) => {
                const asset = assets.find(ass => ass.id === a.assetId);
                const staffMember = staff.find(s => s.id === a.staffId);
                return (
                  <tr key={a.id} style={{ borderBottom: idx < filteredAssignments.length - 1 ? '1px solid #e9ecef' : 'none' }}>
                    <td style={{ padding: '16px' }}><code style={{ background: '#f8f9fa', padding: '4px 8px', borderRadius: '4px' }}>{asset?.tag || 'N/A'}</code></td>
                    <td style={{ padding: '16px' }}>{asset?.name || 'N/A'}</td>
                    <td style={{ padding: '16px' }}>{staffMember?.name || 'N/A'}</td>
                    <td style={{ padding: '16px' }}>{staffMember?.department || 'N/A'}</td>
                    <td style={{ padding: '16px' }}>{new Date(a.assignedDate).toLocaleDateString()}</td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => handleViewDetails(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }} title="View Details"><FiEye size={16} /></button>
                        <button onClick={() => downloadAssignment(a, 'html')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FFC72C' }} title="Download"><FiDownload size={16} /></button>
                        <button onClick={() => handlePrintAssignment(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2e7d32' }} title="Print"><FiPrinter size={16} /></button>
                        <button onClick={() => handleSendReminder(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ed6c02' }} title="Send Reminder"><FiMail size={16} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredAssignments.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>No assignments found</div>}
      </div>

      {/* View Details Modal */}
      {showViewModal && selectedAssignment && (() => {
        const asset = assets.find(a => a.id === selectedAssignment.assetId);
        const staffMember = staff.find(s => s.id === selectedAssignment.staffId);
        return (
          <div className="modal-overlay" onClick={() => setShowViewModal(false)} style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
          }}>
            <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ color: '#006847' }}>Assignment Details</h2>
                <button onClick={() => setShowViewModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ color: '#FFC72C', marginBottom: '10px' }}>Asset Information</h3>
                <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                  <strong>Asset Tag:</strong> {asset?.tag}<br/>
                  <strong>Asset Name:</strong> {asset?.name}<br/>
                  <strong>Serial Number:</strong> {asset?.serial}<br/>
                  <strong>Value:</strong> ${asset?.value?.toLocaleString() || 0}<br/>
                  <strong>Condition:</strong> {asset?.condition}<br/>
                  <strong>Location:</strong> {asset?.location}
                </div>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ color: '#FFC72C', marginBottom: '10px' }}>Staff Information</h3>
                <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                  <strong>Name:</strong> {staffMember?.name}<br/>
                  <strong>Position:</strong> {staffMember?.position}<br/>
                  <strong>Department:</strong> {staffMember?.department}<br/>
                  <strong>Division:</strong> {staffMember?.division || 'N/A'}<br/>
                  <strong>Location:</strong> {staffMember?.location}<br/>
                  <strong>Email:</strong> {staffMember?.email || 'N/A'}<br/>
                  <strong>Phone:</strong> {staffMember?.phone || 'N/A'}
                </div>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <h3 style={{ color: '#FFC72C', marginBottom: '10px' }}>Assignment Details</h3>
                <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px' }}>
                  <strong>Assignment Date:</strong> {new Date(selectedAssignment.assignedDate).toLocaleString()}<br/>
                  <strong>Signature:</strong> {selectedAssignment.signature}<br/>
                  <strong>Status:</strong> Active
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button onClick={() => downloadAssignment(selectedAssignment, 'html')} style={{ padding: '8px 16px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Download as HTML</button>
                <button onClick={() => downloadAssignment(selectedAssignment, 'doc')} style={{ padding: '8px 16px', background: '#FFC72C', color: '#1E2A3A', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Download as Word</button>
                <button onClick={() => handlePrintAssignment(selectedAssignment)} style={{ padding: '8px 16px', background: '#2e7d32', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Print</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)} style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: '20px' }}>Assign Asset</h3>
            <select onChange={(e) => setSelectedAsset(assets.find(a => a.id === parseInt(e.target.value)))} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }}>
              <option value="">Select Asset</option>
              {availableAssets.map(a => <option key={a.id} value={a.id}>{a.tag} - {a.name}</option>)}
            </select>
            <select onChange={(e) => setSelectedStaff(staff.find(s => s.id === parseInt(e.target.value)))} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }}>
              <option value="">Select Staff</option>
              {staff.map(s => <option key={s.id} value={s.id}>{s.name} - {s.position}</option>)}
            </select>
            <input type="text" placeholder="Digital Signature (Full Name)" value={signature} onChange={(e) => setSignature(e.target.value)} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }} />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button onClick={() => setShowAssignModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleAssign} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}><FiCheckCircle /> Confirm Assignment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;