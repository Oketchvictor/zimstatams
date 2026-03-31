import React, { useState } from 'react';
import { FiSettings, FiBell, FiMoon, FiGlobe, FiSave, FiRefreshCw, FiPlus } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Settings = () => {
  const [settings, setSettings] = useState({
    theme: 'light',
    notifications: true,
    emailAlerts: true,
    language: 'en',
    dateFormat: 'DD/MM/YYYY'
  });
  const [newCategory, setNewCategory] = useState('');
  const [categories, setCategories] = useState(['Tablet', 'Laptop', 'Furniture', 'Vehicle', 'AV Equipment', 'Appliance', 'Networking']);

  const handleSave = () => {
    localStorage.setItem('zimstat_settings', JSON.stringify(settings));
    toast.success('Settings saved successfully');
  };

  const handleAddCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      localStorage.setItem('zimstat_categories', JSON.stringify([...categories, newCategory]));
      toast.success(`Category "${newCategory}" added`);
      setNewCategory('');
    } else if (categories.includes(newCategory)) {
      toast.warning('Category already exists');
    } else {
      toast.warning('Please enter a category name');
    }
  };

  const handleReset = () => {
    setSettings({ theme: 'light', notifications: true, emailAlerts: true, language: 'en', dateFormat: 'DD/MM/YYYY' });
    toast.info('Settings reset to default');
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A' }}>Settings</h1>
        <p style={{ color: '#6c757d' }}>Manage application preferences and configurations</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiSettings /> General Settings</h3>
          <div style={{ marginBottom: '16px' }}><label>Theme</label><select value={settings.theme} onChange={(e) => setSettings({...settings, theme: e.target.value})} style={{ width: '100%', padding: '10px', marginTop: '8px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="light">Light Theme</option><option value="dark">Dark Theme (Coming Soon)</option></select></div>
          <div style={{ marginBottom: '16px' }}><label>Language</label><select value={settings.language} onChange={(e) => setSettings({...settings, language: e.target.value})} style={{ width: '100%', padding: '10px', marginTop: '8px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="en">English</option><option value="sn">Shona (Coming Soon)</option><option value="nd">Ndebele (Coming Soon)</option></select></div>
          <div style={{ marginBottom: '16px' }}><label>Date Format</label><select value={settings.dateFormat} onChange={(e) => setSettings({...settings, dateFormat: e.target.value})} style={{ width: '100%', padding: '10px', marginTop: '8px', border: '1px solid #ddd', borderRadius: '8px' }}><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option><option value="YYYY-MM-DD">YYYY-MM-DD</option></select></div>
        </div>

        <div style={{ background: 'white', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiBell /> Notification Settings</h3>
          <div style={{ marginBottom: '16px' }}><input type="checkbox" checked={settings.notifications} onChange={(e) => setSettings({...settings, notifications: e.target.checked})} style={{ marginRight: '8px' }} /> Enable Desktop Notifications</div>
          <div><input type="checkbox" checked={settings.emailAlerts} onChange={(e) => setSettings({...settings, emailAlerts: e.target.checked})} style={{ marginRight: '8px' }} /> Email Alerts for Critical Issues</div>
        </div>

        <div style={{ background: 'white', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}><FiPlus /> Asset Categories</h3>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}><input type="text" placeholder="New category name" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} style={{ flex: 1, padding: '10px', border: '1px solid #ddd', borderRadius: '8px' }} /><button onClick={handleAddCategory} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px' }}><FiPlus /> Add</button></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>{categories.map(cat => <span key={cat} style={{ padding: '4px 12px', background: '#f8f9fa', borderRadius: '20px', fontSize: '12px' }}>{cat}</span>)}</div>
        </div>

        <div style={{ background: 'white', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ marginBottom: '20px' }}>System Information</h3>
          <div><strong>Version:</strong> ZIMSTAT AMS v2.0</div>
          <div><strong>Last Updated:</strong> March 2025</div>
          <div><strong>Support:</strong> support@zimstat.gov.zw</div>
          <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}><button onClick={handleSave} style={{ padding: '10px 20px', background: '#006847', color: 'white', border: 'none', borderRadius: '8px' }}><FiSave /> Save Changes</button><button onClick={handleReset} style={{ padding: '10px 20px', background: '#f8f9fa', border: '1px solid #ddd', borderRadius: '8px' }}><FiRefreshCw /> Reset Defaults</button></div>
        </div>
      </div>
    </div>
  );
};

export default Settings;