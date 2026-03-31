import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiBell, FiSearch, FiUser, FiHome, 
  FiChevronRight, FiLogOut, FiUserCheck, FiSettings,
  FiMail, FiBellOff
} from 'react-icons/fi';
import { toast } from 'react-toastify';

const Topbar = ({ pageName, onSearchClick, onAddAssetClick }) => {
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'danger', message: '3 assets due for maintenance', link: '/maintenance', time: '2 hours ago' },
    { id: 2, type: 'warn', message: 'Vehicle insurance expiring soon', link: '/other-assets', time: '5 hours ago' },
    { id: 3, type: 'info', message: 'New staff members added', link: '/staff', time: '1 day ago' }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [user, setUser] = useState({ name: 'Admin Seovo', role: 'System Administrator', email: 'admin@zimstat.gov.zw' });
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 992);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && !e.target.matches('input, textarea, select')) {
        e.preventDefault();
        if (onSearchClick) onSearchClick();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onSearchClick]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const markAllRead = () => {
    setNotifications([]);
    setShowNotifications(false);
    toast.info('All notifications marked as read');
  };

  return (
    <header style={{
      height: '60px',
      background: 'white',
      borderBottom: '1px solid #e9ecef',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: isMobile ? '0 16px' : '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 300,
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
    }}>
      <div>
        <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: '600', color: '#1E2A3A' }}>{pageName}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#6c757d', marginTop: '2px' }}>
          <Link to="/" style={{ color: '#6c757d', textDecoration: 'none' }}>Home</Link>
          <FiChevronRight size={10} />
          <span>{pageName}</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px' }}>
        <button
          onClick={onSearchClick}
          style={{
            width: isMobile ? '32px' : '36px',
            height: isMobile ? '32px' : '36px',
            borderRadius: '8px',
            background: '#f8f9fa',
            border: '1px solid #e9ecef',
            color: '#6c757d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative'
          }}
          title="Search (/)"
        >
          <FiSearch size={16} />
          <span style={{
            position: 'absolute',
            bottom: '-2px',
            right: '-2px',
            fontSize: '8px',
            background: '#e9ecef',
            padding: '1px 3px',
            borderRadius: '4px'
          }}>/</span>
        </button>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            style={{
              width: isMobile ? '32px' : '36px',
              height: isMobile ? '32px' : '36px',
              borderRadius: '8px',
              background: '#f8f9fa',
              border: '1px solid #e9ecef',
              color: '#6c757d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative'
            }}
          >
            <FiBell size={16} />
            {notifications.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-2px',
                width: '8px',
                height: '8px',
                background: '#dc3545',
                borderRadius: '50%'
              }} />
            )}
          </button>

          {showNotifications && (
            <div style={{
              position: 'absolute',
              top: '45px',
              right: 0,
              width: '320px',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              zIndex: 1000,
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '12px 16px',
                borderBottom: '1px solid #e9ecef',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontWeight: 600 }}>Notifications</span>
                <button
                  onClick={markAllRead}
                  style={{ background: 'none', border: 'none', color: '#006847', fontSize: '11px', cursor: 'pointer' }}
                >
                  Mark all read
                </button>
              </div>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#6c757d' }}>
                    <FiBellOff size={24} style={{ marginBottom: '8px' }} />
                    <div>No notifications</div>
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        navigate(notif.link);
                        setShowNotifications(false);
                      }}
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #e9ecef',
                        cursor: 'pointer',
                        borderLeft: `3px solid ${notif.type === 'danger' ? '#dc3545' : notif.type === 'warn' ? '#ffc107' : '#006847'}`
                      }}
                    >
                      <div style={{ fontSize: '13px', color: '#1E2A3A' }}>{notif.message}</div>
                      <div style={{ fontSize: '10px', color: '#6c757d', marginTop: '4px' }}>{notif.time}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#006847',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold'
            }}>
              AS
            </div>
            {!isMobile && (
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '13px', fontWeight: 500, color: '#1E2A3A' }}>{user.name}</div>
                <div style={{ fontSize: '10px', color: '#6c757d' }}>{user.role}</div>
              </div>
            )}
          </button>

          {showUserMenu && (
            <div style={{
              position: 'absolute',
              top: '45px',
              right: 0,
              width: '240px',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              zIndex: 1000,
              overflow: 'hidden'
            }}>
              <div style={{ padding: '16px', textAlign: 'center', borderBottom: '1px solid #e9ecef' }}>
                <div style={{ fontWeight: 600, color: '#1E2A3A' }}>{user.name}</div>
                <div style={{ fontSize: '11px', color: '#6c757d' }}>{user.email}</div>
                <div style={{
                  marginTop: '8px',
                  padding: '2px 8px',
                  background: '#e8f5e9',
                  color: '#006847',
                  borderRadius: '20px',
                  fontSize: '10px',
                  display: 'inline-block'
                }}>
                  {user.role}
                </div>
              </div>
              <button
                onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px'
                }}
              >
                <FiUserCheck size={14} /> My Profile
              </button>
              <button
                onClick={() => { navigate('/settings'); setShowUserMenu(false); }}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px'
                }}
              >
                <FiSettings size={14} /> Settings
              </button>
              <div style={{ height: '1px', background: '#e9ecef', margin: '4px 0' }} />
              <button
                onClick={handleLogout}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px',
                  color: '#dc3545'
                }}
              >
                <FiLogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>

        <button
          onClick={onAddAssetClick}
          style={{
            background: '#006847',
            color: 'white',
            border: 'none',
            padding: isMobile ? '6px 12px' : '8px 16px',
            borderRadius: '8px',
            fontSize: isMobile ? '12px' : '13px',
            fontWeight: 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <FiSearch size={14} /> Add Asset
        </button>
      </div>
    </header>
  );
};

export default Topbar;