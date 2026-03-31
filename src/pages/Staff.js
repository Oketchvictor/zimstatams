import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  FiUsers, FiUserPlus, FiSearch, FiMail, FiPhone, FiMapPin, 
  FiEdit, FiTrash2, FiDownload, FiEye, FiCheckCircle, FiX,
  FiSave, FiUserCheck
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';

const Staff = () => {
  const { staff, assets, assignments, updateStaff, deleteStaff, addStaff } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showAssetsModal, setShowAssetsModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    department: '',
    division: '',
    location: '',
    email: '',
    phone: ''
  });

  const departments = ['HR', 'Finance', "DG's Office", 'ICT', 'Production Statistics', 'Macrostatistics', 'Demography & Analysis', 'Statistical Services'];
  const divisions = {
    'HR': ['HR'],
    'Finance': ['Stores & Admin', 'Transport', 'Accounts'],
    "DG's Office": ['Audit', 'PR', 'Risk Management'],
    'ICT': ['Network', 'Data Processing', 'Application Dev'],
    'Production Statistics': ['Industry', 'ICT', 'Environment', 'Agriculture'],
    'Macrostatistics': ['National Accounts', 'Prices', 'Trade'],
    'Demography & Analysis': ['Vital Statistics', 'Social Analysis', 'Demography'],
    'Statistical Services': ['NSS', 'Sampling Unit', 'Provincial Operations', 'Cartography']
  };
  const locations = ['Harare', 'Bulawayo', 'Manicaland', 'Mashonaland Central', 'Mashonaland East', 'Mashonaland West', 'Matabeleland North', 'Matabeleland South', 'Midlands', 'Masvingo'];

  const filteredStaff = staff.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.employeeId && s.employeeId.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getStaffAssets = (staffMember) => {
    return assets.filter(asset => asset.assignedTo === staffMember.name);
  };

  const handleAddStaff = () => {
    if (!formData.name || !formData.position || !formData.department) {
      toast.warning('Please fill in all required fields');
      return;
    }
    addStaff(formData);
    toast.success(`Staff member ${formData.name} added successfully`);
    setShowAddModal(false);
    setFormData({ name: '', position: '', department: '', division: '', location: '', email: '', phone: '' });
  };

  const handleEditStaff = () => {
    if (!selectedStaff) return;
    updateStaff(selectedStaff.id, formData);
    toast.success(`Staff member ${formData.name} updated successfully`);
    setShowEditModal(false);
    setSelectedStaff(null);
  };

  const handleDeleteStaff = (staffMember) => {
    if (window.confirm(`Are you sure you want to delete ${staffMember.name}?`)) {
      deleteStaff(staffMember.id);
      toast.success(`Staff member ${staffMember.name} deleted`);
    }
  };

  const openEditModal = (staffMember) => {
    setSelectedStaff(staffMember);
    setFormData({
      name: staffMember.name,
      position: staffMember.position,
      department: staffMember.department,
      division: staffMember.division || '',
      location: staffMember.location,
      email: staffMember.email || '',
      phone: staffMember.phone || ''
    });
    setShowEditModal(true);
  };

  const generateStaffReport = (staffMember) => {
    const staffAssets = getStaffAssets(staffMember);
    const totalValue = staffAssets.reduce((sum, a) => sum + (a.value || 0), 0);
    
    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Staff Report - ${staffMember.name}</title>
        <style>
          body { font-family: 'Inter', sans-serif; margin: 40px; position: relative; }
          body::before { content: "ZIMSTAT"; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; color: rgba(0,104,71,0.03); pointer-events: none; }
          .container { max-width: 800px; margin: 0 auto; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #006847; padding-bottom: 20px; }
          .title { color: #006847; font-size: 24px; font-weight: bold; }
          .info-card { background: #f8f9fa; padding: 20px; border-radius: 12px; margin: 20px 0; }
          table { width: 100%; border-collapse: collapse; margin: 15px 0; }
          th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
          th { background: #006847; color: white; }
          .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="title">ZIMSTAT Staff Asset Report</div>
            <div>Generated: ${new Date().toLocaleString()}</div>
          </div>
          <div class="info-card">
            <h3>Staff Information</h3>
            <p><strong>Name:</strong> ${staffMember.name}</p>
            <p><strong>Position:</strong> ${staffMember.position}</p>
            <p><strong>Department:</strong> ${staffMember.department}</p>
            <p><strong>Division:</strong> ${staffMember.division || 'N/A'}</p>
            <p><strong>Location:</strong> ${staffMember.location}</p>
            <p><strong>Email:</strong> ${staffMember.email || 'N/A'}</p>
            <p><strong>Phone:</strong> ${staffMember.phone || 'N/A'}</p>
          </div>
          <h3>Assets Assigned (${staffAssets.length})</h3>
          ${staffAssets.length === 0 ? '<p>No assets assigned to this staff member.</p>' : `
            <table>
              <thead><tr><th>Asset Tag</th><th>Asset Name</th><th>Serial</th><th>Value (USD)</th></tr></thead>
              <tbody>${staffAssets.map(a => `<tr><td>${a.tag}</td><td>${a.name}</td><td>${a.serial}</td><td>$${a.value?.toLocaleString() || 0}</td></tr>`).join('')}</tbody>
            </table>
            <p><strong>Total Value:</strong> $${totalValue.toLocaleString()}</p>
          `}
          <div class="footer">ZIMSTAT Asset Management System | © ${new Date().getFullYear()}</div>
        </div>
      </body>
      </html>
    `;
    
    const blob = new Blob([reportHtml], { type: 'text/html' });
    saveAs(blob, `Staff_Report_${staffMember.name}_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Staff report generated');
  };

  const exportStaffList = () => {
    const reportHtml = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"><title>ZIMSTAT Staff Directory</title>
      <style>
        body { font-family: 'Inter', sans-serif; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #006847; }
        .title { color: #006847; font-size: 24px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
        th { background: #006847; color: white; }
      </style>
      </head>
      <body>
        <div class="header"><div class="title">ZIMSTAT Staff Directory</div><div>Total Staff: ${staff.length}</div><div>Generated: ${new Date().toLocaleString()}</div></div>
        <table><thead><tr><th>Employee ID</th><th>Name</th><th>Position</th><th>Department</th><th>Division</th><th>Location</th></tr></thead>
        <tbody>${staff.map(s => `<tr><td>${s.employeeId || 'N/A'}</td><td>${s.name}</td><td>${s.position}</td><td>${s.department}</td><td>${s.division || '-'}</td><td>${s.location}</td></tr>`).join('')}</tbody></table>
      </body>
      </html>
    `;
    const blob = new Blob([reportHtml], { type: 'text/html' });
    saveAs(blob, `ZIMSTAT_Staff_Directory_${new Date().toISOString().slice(0,10)}.html`);
    toast.success('Staff directory exported');
  };

  const stats = {
    total: staff.length,
    departments: [...new Set(staff.map(s => s.department))].length,
    locations: [...new Set(staff.map(s => s.location))].length,
    withAssets: staff.filter(s => getStaffAssets(s).length > 0).length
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
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Staff Directory</h1>
          <p style={{ color: '#6c757d', fontSize: '14px' }}>Manage ZIMSTAT personnel (${staff.length} staff members)</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={exportStaffList} style={{
            background: 'white',
            color: '#006847',
            border: '1px solid #e9ecef',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}><FiDownload /> Export</button>
          <button onClick={() => setShowAddModal(true)} style={{
            background: '#006847',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}><FiUserPlus /> Add Staff</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <StatCard icon={FiUsers} value={stats.total} label="Total Staff" color="#006847" />
        <StatCard icon={FiUserCheck} value={stats.withAssets} label="With Assets" color="#FFC72C" />
        <StatCard icon={FiUsers} value={stats.departments} label="Departments" color="#DE3C1B" />
        <StatCard icon={FiMapPin} value={stats.locations} label="Locations" color="#006847" />
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <FiSearch size={20} style={{ color: '#6c757d' }} />
          <input type="text" placeholder="Search by name, position, department, or location..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, padding: '10px', border: 'none', outline: 'none', fontSize: '14px' }} />
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>ID</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>Name</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>Position</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>Department</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>Division</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>Location</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>Assets</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6c757d' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStaff.map((staffMember, idx) => {
                const staffAssets = getStaffAssets(staffMember);
                return (
                  <tr key={staffMember.id} style={{ borderBottom: idx < filteredStaff.length - 1 ? '1px solid #e9ecef' : 'none' }}>
                    <td style={{ padding: '16px', fontSize: '12px', color: '#6c757d' }}>{staffMember.employeeId || `ZIM${String(staffMember.id).padStart(3, '0')}`}</td>
                    <td style={{ padding: '16px', fontWeight: '500' }}>{staffMember.name}</td>
                    <td style={{ padding: '16px' }}>{staffMember.position}</td>
                    <td style={{ padding: '16px' }}>{staffMember.department}</td>
                    <td style={{ padding: '16px' }}>{staffMember.division || '-'}</td>
                    <td style={{ padding: '16px' }}>{staffMember.location}</td>
                    <td style={{ padding: '16px' }}>
                      <button onClick={() => { setSelectedStaff(staffMember); setShowAssetsModal(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }}>
                        <FiEye size={16} /> {staffAssets.length}
                      </button>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => generateStaffReport(staffMember)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FFC72C' }} title="Generate Report"><FiDownload size={16} /></button>
                        <button onClick={() => openEditModal(staffMember)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#006847' }} title="Edit"><FiEdit size={16} /></button>
                        <button onClick={() => handleDeleteStaff(staffMember)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc3545' }} title="Delete"><FiTrash2 size={16} /></button>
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

      {/* Add Staff Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowAddModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <h3>Add New Staff Member</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '20px' }}>
              <input type="text" placeholder="Full Name *" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
              <input type="text" placeholder="Position *" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
              <select value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value, division: ''})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }}>
                <option value="">Select Department *</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={formData.division} onChange={(e) => setFormData({...formData, division: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} disabled={!formData.department}>
                <option value="">Select Division</option>
                {formData.department && divisions[formData.department]?.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }}>
                <option value="">Select Location *</option>
                {locations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
              <input type="tel" placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => setShowAddModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleAddStaff} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}><FiSave /> Add Staff</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {showEditModal && selectedStaff && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowEditModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <h3>Edit Staff Member</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '20px' }}>
              <input type="text" placeholder="Full Name *" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
              <input type="text" placeholder="Position *" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
              <select value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value, division: ''})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }}>
                <option value="">Select Department *</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={formData.division} onChange={(e) => setFormData({...formData, division: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} disabled={!formData.department}>
                <option value="">Select Division</option>
                {formData.department && divisions[formData.department]?.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }}>
                <option value="">Select Location *</option>
                {locations.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
              <input type="tel" placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} />
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button onClick={() => setShowEditModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleEditStaff} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}><FiSave /> Update Staff</button>
            </div>
          </div>
        </div>
      )}

      {/* View Assets Modal */}
      {showAssetsModal && selectedStaff && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowAssetsModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '700px', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <h3>Assets Assigned to {selectedStaff.name}</h3>
            {getStaffAssets(selectedStaff).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>No assets assigned</div>
            ) : (
              <table style={{ width: '100%', marginTop: '20px' }}>
                <thead><tr><th>Tag</th><th>Name</th><th>Serial</th><th>Value (USD)</th></tr></thead>
                <tbody>{getStaffAssets(selectedStaff).map(asset => (
                  <tr key={asset.id}><td>{asset.tag}</td><td>{asset.name}</td><td>{asset.serial}</td><td>${asset.value?.toLocaleString() || 0}</td></tr>
                ))}</tbody>
              </table>
            )}
            <button onClick={() => setShowAssetsModal(false)} style={{ marginTop: '20px', padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Staff;