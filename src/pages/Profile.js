import React, { useState, useEffect } from 'react';
import { FiUser, FiMail, FiPhone, FiBriefcase, FiMapPin, FiSave, FiEdit2, FiLock, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: 'Admin Seovo',
    email: 'admin@zimstat.gov.zw',
    phone: '+263 712 345 678',
    department: 'ICT',
    position: 'System Administrator',
    location: 'Harare'
  });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      setFormData({
        name: parsed.first_name ? `${parsed.first_name} ${parsed.last_name}` : 'Admin Seovo',
        email: parsed.email || 'admin@zimstat.gov.zw',
        phone: parsed.profile?.phone || '+263 712 345 678',
        department: parsed.profile?.department || 'ICT',
        position: 'System Administrator',
        location: 'Harare'
      });
    }
  }, []);

  const handleSave = () => {
    const updatedUser = {
      ...user,
      first_name: formData.name.split(' ')[0],
      last_name: formData.name.split(' ')[1] || '',
      email: formData.email,
      profile: { ...user?.profile, phone: formData.phone, department: formData.department }
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    setIsEditing(false);
    toast.success('Profile updated successfully');
  };

  const handlePasswordChange = () => {
    if (passwordData.new !== passwordData.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordData.new.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    toast.success('Password changed successfully');
    setShowPasswordModal(false);
    setPasswordData({ current: '', new: '', confirm: '' });
  };

  return (
    <div style={{ animation: 'fadeInUp 0.5s ease' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>My Profile</h1>
        <p style={{ color: '#6c757d' }}>Manage your account information and preferences</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: '#006847', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', fontWeight: 'bold', color: 'white' }}>
            {formData.name.charAt(0)}
          </div>
          <h2 style={{ fontSize: '20px', marginBottom: '4px' }}>{formData.name}</h2>
          <p style={{ color: '#006847' }}>{formData.position}</p>
          <button onClick={() => setShowPasswordModal(true)} style={{ marginTop: '16px', padding: '8px 16px', background: 'none', border: '1px solid #e9ecef', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}><FiLock /> Change Password</button>
        </div>

        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px' }}>Personal Information</h3>
            <button onClick={() => setIsEditing(!isEditing)} style={{ background: 'none', border: 'none', color: '#006847', cursor: 'pointer' }}><FiEdit2 /> {isEditing ? 'Cancel' : 'Edit'}</button>
          </div>
          {isEditing ? (
            <>
              <div style={{ marginBottom: '16px' }}><label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#6c757d' }}>Full Name</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              <div style={{ marginBottom: '16px' }}><label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#6c757d' }}>Email</label><input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              <div style={{ marginBottom: '16px' }}><label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#6c757d' }}>Phone</label><input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              <div style={{ marginBottom: '16px' }}><label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#6c757d' }}>Department</label><input type="text" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              <div><label style={{ display: 'block', marginBottom: '8px', fontSize: '12px', color: '#6c757d' }}>Location</label><input type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} /></div>
              <button onClick={handleSave} style={{ marginTop: '20px', width: '100%', padding: '12px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}><FiSave /> Save Changes</button>
            </>
          ) : (
            <>
              <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}><FiUser style={{ color: '#6c757d' }} /><div><div style={{ fontSize: '12px', color: '#6c757d' }}>Full Name</div><div>{formData.name}</div></div></div>
              <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}><FiMail style={{ color: '#6c757d' }} /><div><div style={{ fontSize: '12px', color: '#6c757d' }}>Email</div><div>{formData.email}</div></div></div>
              <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}><FiPhone style={{ color: '#6c757d' }} /><div><div style={{ fontSize: '12px', color: '#6c757d' }}>Phone</div><div>{formData.phone}</div></div></div>
              <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}><FiBriefcase style={{ color: '#6c757d' }} /><div><div style={{ fontSize: '12px', color: '#6c757d' }}>Department</div><div>{formData.department}</div></div></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}><FiMapPin style={{ color: '#6c757d' }} /><div><div style={{ fontSize: '12px', color: '#6c757d' }}>Location</div><div>{formData.location}</div></div></div>
            </>
          )}
        </div>
      </div>

      {showPasswordModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowPasswordModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '90%', maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <h3>Change Password</h3>
            <div style={{ marginTop: '20px' }}><input type="password" placeholder="Current Password" value={passwordData.current} onChange={(e) => setPasswordData({...passwordData, current: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '12px' }} /></div>
            <div><input type="password" placeholder="New Password" value={passwordData.new} onChange={(e) => setPasswordData({...passwordData, new: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '12px' }} /></div>
            <div><input type="password" placeholder="Confirm New Password" value={passwordData.confirm} onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '20px' }} /></div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowPasswordModal(false)} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px' }}>Cancel</button>
              <button onClick={handlePasswordChange} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}><FiCheckCircle /> Change Password</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;