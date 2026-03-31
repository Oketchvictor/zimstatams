import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Layout Components
import Sidebar from './components/layout/Sidebar';
import Topbar from './components/layout/Topbar';
import Footer from './components/layout/Footer';

// Page Components
import Dashboard from './pages/Dashboard';
import Tablets from './pages/Tablets';
import Laptops from './pages/Laptops';
import Furniture from './pages/Furniture';
import OtherAssets from './pages/OtherAssets';
import Staff from './pages/Staff';
import Transfers from './pages/Transfers';
import Maintenance from './pages/Maintenance';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import AddAsset from './pages/AddAsset';
import AssetTracking from './pages/AssetTracking';
import Assignments from './pages/Assignments';
import Clearance from './pages/Clearance';
import AdminUsers from './pages/AdminUsers';

// Modal Components
import GlobalSearchModal from './components/modals/GlobalSearchModal';
import AddAssetModal from './components/modals/AddAssetModal';

// Context for global state
import { AppProvider } from './context/AppContext';

function AppContent() {
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [pageName, setPageName] = useState('Dashboard');
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 992);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Set default user for demo
  useEffect(() => {
    if (!localStorage.getItem('user')) {
      const defaultUser = {
        username: 'admin',
        email: 'admin@zimstat.gov.zw',
        first_name: 'Admin',
        last_name: 'Seovo',
        profile: {
          role: 'admin',
          phone: '+263712345678',
          department: 'ICT',
          signature: 'Digital Signature: Admin ZIMSTAT'
        }
      };
      localStorage.setItem('user', JSON.stringify(defaultUser));
      localStorage.setItem('token', 'zimstat-token-2024');
    }
  }, []);

  useEffect(() => {
    const path = location.pathname;
    const pages = {
      '/': 'Dashboard',
      '/tablets': 'Tablets',
      '/laptops': 'Laptops',
      '/furniture': 'Furniture',
      '/other-assets': 'Other Assets',
      '/staff': 'Staff Directory',
      '/transfers': 'Asset Transfers',
      '/maintenance': 'Maintenance',
      '/reports': 'Reports',
      '/profile': 'My Profile',
      '/settings': 'Settings',
      '/add-asset': 'Add Asset',
      '/asset-tracking': 'Asset Tracking',
      '/assignments': 'Asset Assignments',
      '/clearance': 'Staff Clearance',
      '/admin-users': 'Admin Users'
    };
    setPageName(pages[path] || 'Dashboard');
  }, [location]);

  const handleAddAssetClick = () => setShowAddAssetModal(true);
  const handleAddAssetSave = (asset) => {
    console.log('Asset saved:', asset);
    setShowAddAssetModal(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Sidebar />
      
      <div style={{
        flex: 1,
        marginLeft: !isMobile ? '260px' : '0',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        transition: 'margin-left 0.3s ease',
        width: '100%'
      }}>
        <Topbar 
          pageName={pageName} 
          onSearchClick={() => setShowSearchModal(true)}
          onAddAssetClick={handleAddAssetClick}
        />
        
        <div style={{
          flex: 1,
          padding: '24px 28px',
          overflowX: 'hidden',
          width: '100%'
        }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tablets" element={<Tablets />} />
            <Route path="/laptops" element={<Laptops />} />
            <Route path="/furniture" element={<Furniture />} />
            <Route path="/other-assets" element={<OtherAssets />} />
            <Route path="/staff" element={<Staff />} />
            <Route path="/transfers" element={<Transfers />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/add-asset" element={<AddAsset />} />
            <Route path="/asset-tracking" element={<AssetTracking />} />
            <Route path="/assignments" element={<Assignments />} />
            <Route path="/clearance" element={<Clearance />} />
            <Route path="/admin-users" element={<AdminUsers />} />
          </Routes>
        </div>
        
        <Footer />
      </div>

      <GlobalSearchModal 
        show={showSearchModal}
        onHide={() => setShowSearchModal(false)}
      />

      <AddAssetModal
        show={showAddAssetModal}
        onHide={() => setShowAddAssetModal(false)}
        onSave={handleAddAssetSave}
      />

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        style={{ zIndex: 9999 }}
      />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </Router>
  );
}

export default App;