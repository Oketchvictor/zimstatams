import React, { useState } from 'react';
import { FiUserPlus, FiEdit, FiTrash2, FiSave, FiX, FiUserCheck } from 'react-icons/fi';
import { toast } from 'react-toastify';

const AdminUsers = () => {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('zimstat_users');
    return saved ? JSON.parse(saved) : [
      { id: 1, username: 'admin', email: 'admin@zimstat.gov.zw', role: 'admin', password: 'admin123' }
    ];
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', confirmPassword: '', role: 'staff' });

  const handleAddUser = () => {
    if (!newUser.username || !newUser.email || !newUser.password) {
      toast.warning('Please fill all fields');
      return;
    }
    if (newUser.password !== newUser.confirmPassword) {
      toast.warning('Passwords do not match');
      return;
    }
    const newUserObj = { ...newUser, id: users.length + 1 };
    const updatedUsers = [...users, newUserObj];
    setUsers(updatedUsers);
    localStorage.setItem('zimstat_users', JSON.stringify(updatedUsers));
    toast.success('User added successfully');
    setShowAddModal(false);
    setNewUser({ username: '', email: '', password: '', confirmPassword: '', role: 'staff' });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div><h1>Admin Users</h1><p>Manage system administrators and staff</p></div>
        <button onClick={() => setShowAddModal(true)} style={{ background: '#006847', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px' }}><FiUserPlus /> Add User</button>
      </div>
      
      <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%' }}>
          <thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
          <tbody>{users.map(user => <tr key={user.id}><td>{user.username}</td><td>{user.email}</td><td>{user.role}</td><td><FiEdit /><FiTrash2 /></td></tr>)}</tbody>
        </table>
      </div>
      
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '24px', width: '400px' }} onClick={e => e.stopPropagation()}>
            <h3>Add New User</h3>
            <input type="text" placeholder="Username" value={newUser.username} onChange={(e) => setNewUser({...newUser, username: e.target.value})} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }} />
            <input type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }} />
            <input type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }} />
            <input type="password" placeholder="Confirm Password" value={newUser.confirmPassword} onChange={(e) => setNewUser({...newUser, confirmPassword: e.target.value})} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }} />
            <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})} style={{ width: '100%', padding: '10px', margin: '10px 0', border: '1px solid #ddd', borderRadius: '8px' }}><option value="admin">Admin</option><option value="manager">Manager</option><option value="staff">Staff</option></select>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}><button onClick={() => setShowAddModal(false)}>Cancel</button><button onClick={handleAddUser} style={{ background: '#006847', color: 'white', padding: '10px 20px', borderRadius: '8px' }}><FiSave /> Add User</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;