import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiMonitor, FiBox, FiFileText, FiMail, FiPhone, FiUsers } from 'react-icons/fi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{
      background: '#1E2A3A',
      color: '#A0A0A0',
      padding: '24px 32px',
      marginTop: 'auto',
      borderTop: '1px solid #2C3E50'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '6px',
            background: '#FFC72C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: '#1E2A3A'
          }}>
            Z
          </div>
          <div>
            <div style={{ fontWeight: 'bold', color: 'white', fontSize: '14px' }}>ZIMSTAT</div>
            <div style={{ fontSize: '10px' }}>Asset Management System</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: '#A0A0A0', textDecoration: 'none', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiHome size={12} /> Dashboard
          </Link>
          <Link to="/tablets" style={{ color: '#A0A0A0', textDecoration: 'none', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiMonitor size={12} /> Assets
          </Link>
          <Link to="/staff" style={{ color: '#A0A0A0', textDecoration: 'none', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiUsers size={12} /> Staff
          </Link>
          <Link to="/reports" style={{ color: '#A0A0A0', textDecoration: 'none', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiFileText size={12} /> Reports
          </Link>
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '11px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiMail size={12} /> support@zimstat.gov.zw
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FiPhone size={12} /> +263 242 708 111
          </span>
        </div>

        <div style={{ fontSize: '10px' }}>
          &copy; {currentYear} ZIMSTAT. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;