import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  FiGrid, FiMonitor, FiHome, FiPackage, 
  FiUsers, FiRepeat, FiTool, FiFileText, FiSettings,
  FiChevronRight, FiMenu, FiX, FiBox, FiMap,
  FiCheckCircle
} from 'react-icons/fi';

const Sidebar = () => {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 992);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 992;
      setIsMobile(mobile);
      if (!mobile) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile && isMobileOpen) {
      setIsMobileOpen(false);
    }
  }, [location.pathname, isMobile]);

  const navItems = [
    {
      section: 'DASHBOARD',
      items: [
        { path: '/', icon: <FiGrid size={18} />, text: 'Dashboard', badge: null }
      ]
    },
    {
      section: 'ASSETS',
      items: [
        { path: '/tablets', icon: <FiMonitor size={18} />, text: 'Tablets', badge: null },
        { path: '/laptops', icon: <FiMonitor size={18} />, text: 'Laptops', badge: null },
        { path: '/furniture', icon: <FiHome size={18} />, text: 'Furniture', badge: null },
        { path: '/other-assets', icon: <FiPackage size={18} />, text: 'Other Assets', badge: null }
      ]
    },
    {
      section: 'TRACKING',
      items: [
        { path: '/asset-tracking', icon: <FiMap size={18} />, text: 'Asset Tracking', badge: null },
        { path: '/assignments', icon: <FiUsers size={18} />, text: 'Assignments', badge: null }
      ]
    },
    {
      section: 'ADMINISTRATION',
      items: [
        { path: '/staff', icon: <FiUsers size={18} />, text: 'Staff Directory', badge: null },
        { path: '/transfers', icon: <FiRepeat size={18} />, text: 'Transfers', badge: null },
        { path: '/maintenance', icon: <FiTool size={18} />, text: 'Maintenance', badge: null },
        { path: '/clearance', icon: <FiCheckCircle size={18} />, text: 'Clearance', badge: null },
        { path: '/reports', icon: <FiFileText size={18} />, text: 'Reports', badge: null },
        { path: '/admin-users', icon: <FiUsers size={18} />, text: 'Admin Users', badge: null },
        { path: '/settings', icon: <FiSettings size={18} />, text: 'Settings', badge: null }
      ]
    }
  ];

  const showText = () => {
    if (isMobile) return true;
    return !isCollapsed;
  };

  const getSidebarWidth = () => {
    if (isMobile) return '280px';
    return isCollapsed ? '70px' : '260px';
  };

  const getSidebarTransform = () => {
    if (!isMobile) return 'translateX(0)';
    return isMobileOpen ? 'translateX(0)' : 'translateX(-100%)';
  };

  return (
    <>
      {isMobile && (
        <button
          className="mobile-toggle-btn"
          onClick={() => setIsMobileOpen(true)}
          style={{
            position: 'fixed',
            top: '12px',
            left: '16px',
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: '#006847',
            border: 'none',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 1000,
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
          }}
        >
          <FiMenu size={20} />
        </button>
      )}

      {isMobile && isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 998,
            backdropFilter: 'blur(2px)'
          }}
        />
      )}

      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: getSidebarWidth(),
          height: '100vh',
          background: '#1E2A3A',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
          transition: 'width 0.3s ease, transform 0.3s ease',
          transform: getSidebarTransform(),
          zIndex: 999,
          overflow: 'hidden'
        }}
      >
        {isMobile && isMobileOpen && (
          <button
            onClick={() => setIsMobileOpen(false)}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: '#2C3E50',
              border: 'none',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10
            }}
          >
            <FiX size={18} />
          </button>
        )}

        <div style={{ padding: '24px 16px', borderBottom: '1px solid #2C3E50' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: '#FFC72C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}>
              <img 
                src="/zimstat.jpg" 
                alt="ZIMSTAT" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = 'Z';
                }}
              />
            </div>
            {showText() && (
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '14px', color: 'white' }}>ZIMSTAT</div>
                <div style={{ fontSize: '10px', color: '#FFC72C' }}>Asset Management System</div>
              </div>
            )}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0' }}>
          {navItems.map((section, idx) => (
            <div key={idx}>
              {showText() && (
                <div style={{
                  padding: '8px 16px',
                  fontSize: '10px',
                  letterSpacing: '1px',
                  color: '#FFC72C',
                  fontWeight: 600
                }}>
                  {section.section}
                </div>
              )}
              {section.items.map((item, itemIdx) => {
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={itemIdx}
                    to={item.path}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: showText() ? 'flex-start' : 'center',
                      gap: showText() ? '12px' : '0',
                      padding: showText() ? '10px 16px' : '12px',
                      margin: '4px 8px',
                      borderRadius: '8px',
                      color: isActive ? '#FFC72C' : '#A0A0A0',
                      backgroundColor: isActive ? 'rgba(255,199,44,0.1)' : 'transparent',
                      transition: 'all 0.2s',
                      textDecoration: 'none'
                    }}
                  >
                    {item.icon}
                    {showText() && <span style={{ fontSize: '13px' }}>{item.text}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid #2C3E50' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: showText() ? 'flex-start' : 'center',
            gap: showText() ? '12px' : '0',
            padding: '8px'
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#FFC72C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '14px',
              color: '#1E2A3A'
            }}>
              AS
            </div>
            {showText() && (
              <div>
                <div style={{ fontSize: '13px', fontWeight: 500, color: 'white' }}>Admin Seovo</div>
                <div style={{ fontSize: '11px', color: '#A0A0A0' }}>System Administrator</div>
              </div>
            )}
          </div>
        </div>

        {!isMobile && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            style={{
              position: 'absolute',
              bottom: '100px',
              right: '-12px',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: '#2C3E50',
              border: '1px solid #FFC72C',
              color: '#FFC72C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10
            }}
          >
            <FiMenu size={12} />
          </button>
        )}
      </div>
    </>
  );
};

export default Sidebar;