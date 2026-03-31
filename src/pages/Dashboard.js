import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  FiBox, FiUserCheck, FiPackage, FiTool, FiMapPin, FiTrendingUp, 
  FiAlertCircle, FiCheckCircle, FiClock, FiDownload, FiPlus,
  FiRefreshCw, FiCalendar, FiSearch
} from 'react-icons/fi';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { assets, staff, assignments, transfers, maintenance } = useAppContext();
  const [stats, setStats] = useState({
    totalAssets: 0,
    assignedAssets: 0,
    inStock: 0,
    underRepair: 0,
    missing: 0,
    byCategory: {},
    byProvince: {}
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleEvent, setScheduleEvent] = useState({
    title: '',
    date: '',
    time: '',
    description: ''
  });
  const mapRef = useRef(null);
  const leafletMap = useRef(null);

  useEffect(() => {
    loadDashboardData();
  }, [assets, staff, assignments, transfers, maintenance]);

  const loadDashboardData = () => {
    // Calculate stats
    const byCategory = {};
    const byProvince = {};
    
    assets.forEach(asset => {
      // Category stats
      if (!byCategory[asset.category]) {
        byCategory[asset.category] = { total: 0, active: 0, stock: 0, repair: 0 };
      }
      byCategory[asset.category].total++;
      if (asset.status === 'active') byCategory[asset.category].active++;
      if (asset.status === 'stock') byCategory[asset.category].stock++;
      if (asset.status === 'repair') byCategory[asset.category].repair++;
      
      // Location stats
      if (!byProvince[asset.location]) {
        byProvince[asset.location] = 0;
      }
      byProvince[asset.location]++;
    });
    
    setStats({
      totalAssets: assets.length,
      assignedAssets: assets.filter(a => a.status === 'active').length,
      inStock: assets.filter(a => a.status === 'stock').length,
      underRepair: assets.filter(a => a.status === 'repair').length,
      missing: assets.filter(a => a.status === 'missing').length,
      byCategory,
      byProvince
    });
    
    // Recent activity
    const activities = [
      ...assignments.slice(-5).map(a => ({ ...a, type: 'assignment' })),
      ...transfers.slice(-5).map(t => ({ ...t, type: 'transfer' })),
      ...maintenance.slice(-5).map(m => ({ ...m, type: 'maintenance' }))
    ].sort((a, b) => new Date(b.assignedDate || b.transferDate || b.reportedDate) - new Date(a.assignedDate || a.transferDate || a.reportedDate)).slice(0, 10);
    
    setRecentActivity(activities);
  };

  // Initialize Map
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;
    
    leafletMap.current = L.map(mapRef.current).setView([-19.0154, 29.1549], 6);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(leafletMap.current);
    
    // Add markers for assets with locations
    assets.forEach(asset => {
      if (asset.lat && asset.lng) {
        const color = asset.status === 'active' ? '#006847' : 
                      asset.status === 'stock' ? '#FFC72C' : 
                      asset.status === 'repair' ? '#DE3C1B' : '#888';
        
        const marker = L.circleMarker([asset.lat, asset.lng], {
          radius: 8,
          fillColor: color,
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8
        }).addTo(leafletMap.current);
        
        marker.bindPopup(`
          <div style="font-family: Inter, sans-serif;">
            <strong>${asset.tag}</strong><br/>
            ${asset.name}<br/>
            Status: ${asset.status}<br/>
            Location: ${asset.location}
          </div>
        `);
      }
    });
    
    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, [assets]);

  const handleScheduleEvent = () => {
    if (!scheduleEvent.title || !scheduleEvent.date) {
      toast.warning('Please fill in all required fields');
      return;
    }
    
    const events = JSON.parse(localStorage.getItem('zimstat_events') || '[]');
    const newEvent = {
      ...scheduleEvent,
      id: Date.now(),
      createdAt: new Date().toISOString()
    };
    events.push(newEvent);
    localStorage.setItem('zimstat_events', JSON.stringify(events));
    toast.success('Event scheduled successfully');
    setShowScheduleModal(false);
    setScheduleEvent({ title: '', date: '', time: '', description: '' });
  };

  const StatCard = ({ icon: Icon, title, value, color, trend, onClick }) => (
    <div 
      onClick={onClick}
      style={{
        background: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
        borderBottom: `3px solid ${color}`
      }}
      className="card-hover"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '12px', color: '#6c757d', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            {title}
          </div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1E2A3A', marginTop: '8px' }}>
            {value}
          </div>
          {trend && (
            <div style={{ fontSize: '12px', color: trend > 0 ? '#2e7d32' : '#c62828', marginTop: '8px' }}>
              <FiTrendingUp size={12} style={{ marginRight: '4px' }} />
              {Math.abs(trend)}% from last month
            </div>
          )}
        </div>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: `${color}10`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: color
        }}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );

  const getActivityIcon = (type) => {
    switch(type) {
      case 'assignment': return <FiUserCheck size={14} style={{ color: '#006847' }} />;
      case 'transfer': return <FiMapPin size={14} style={{ color: '#FFC72C' }} />;
      case 'maintenance': return <FiTool size={14} style={{ color: '#DE3C1B' }} />;
      default: return <FiBox size={14} />;
    }
  };

  return (
    <div style={{ animation: 'fadeInUp 0.5s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E2A3A', marginBottom: '4px' }}>
            Asset Management Dashboard
          </h1>
          <p style={{ color: '#6c757d', fontSize: '14px' }}>
            ZIMSTAT - Zimbabwe National Statistics Agency
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={() => setShowScheduleModal(true)}
            style={{
              background: '#FFC72C',
              color: '#1E2A3A',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease'
            }}
            className="btn-zimstat-gold"
          >
            <FiCalendar size={18} /> Schedule Event
          </button>
          <button 
            onClick={() => window.location.href = '/reports'}
            style={{
              background: '#006847',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease'
            }}
            className="btn-zimstat"
          >
            <FiDownload size={18} /> Generate Report
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <StatCard icon={FiBox} title="Total Assets" value={stats.totalAssets} color="#006847" trend={12} />
        <StatCard icon={FiUserCheck} title="Assigned Assets" value={stats.assignedAssets} color="#FFC72C" trend={8} />
        <StatCard icon={FiPackage} title="In Stock" value={stats.inStock} color="#006847" trend={-3} />
        <StatCard icon={FiTool} title="Under Repair" value={stats.underRepair} color="#DE3C1B" />
        <StatCard icon={FiAlertCircle} title="Missing" value={stats.missing} color="#c62828" />
      </div>

      {/* Charts and Map Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        {/* Category Breakdown */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E2A3A', marginBottom: '16px' }}>
            Assets by Category
          </h3>
          {Object.entries(stats.byCategory).map(([category, data]) => (
            <div key={category} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: '#6c757d' }}>{category}</span>
                <span style={{ fontSize: '13px', fontWeight: '500' }}>{data.total}</span>
              </div>
              <div style={{ height: '8px', background: '#e9ecef', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{
                  width: `${(data.total / stats.totalAssets) * 100}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #006847, #FFC72C)',
                  borderRadius: '4px',
                  transition: 'width 0.5s ease'
                }} />
              </div>
            </div>
          ))}
        </div>

        {/* Asset Map */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E2A3A', marginBottom: '16px' }}>
            Asset Locations Map
          </h3>
          <div ref={mapRef} style={{ height: '300px', borderRadius: '12px', overflow: 'hidden' }} />
          <div style={{ marginTop: '12px', display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#006847' }} />
              <span style={{ fontSize: '11px' }}>Active</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#FFC72C' }} />
              <span style={{ fontSize: '11px' }}>In Stock</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#DE3C1B' }} />
              <span style={{ fontSize: '11px' }}>Under Repair</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity and Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        {/* Recent Activity */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E2A3A' }}>
              Recent Activity
            </h3>
            <button 
              onClick={() => window.location.href = '/transfers'}
              style={{ background: 'none', border: 'none', color: '#006847', cursor: 'pointer', fontSize: '12px' }}
            >
              View All
            </button>
          </div>
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {recentActivity.map((activity, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 0',
                borderBottom: idx < recentActivity.length - 1 ? '1px solid #e9ecef' : 'none'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#f8f9fa',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {getActivityIcon(activity.type)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: '#1E2A3A' }}>
                    {activity.type === 'assignment' && `Assigned ${activity.assetName || 'Asset'} to ${activity.staffName}`}
                    {activity.type === 'transfer' && `Transferred ${activity.assetName || 'Asset'} to ${activity.toLocation}`}
                    {activity.type === 'maintenance' && `Maintenance reported for ${activity.assetName || 'Asset'}`}
                  </div>
                  <div style={{ fontSize: '11px', color: '#6c757d' }}>
                    {new Date(activity.assignedDate || activity.transferDate || activity.reportedDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
                No recent activity
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E2A3A', marginBottom: '16px' }}>
            Quick Actions
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <button 
              onClick={() => window.location.href = '/add-asset'}
              style={{
                background: '#f8f9fa',
                border: '1px solid #e9ecef',
                padding: '12px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center'
              }}
              className="card-hover"
            >
              <FiPlus size={20} style={{ marginBottom: '8px', color: '#006847' }} />
              <div style={{ fontSize: '12px', fontWeight: '500' }}>Add New Asset</div>
            </button>
            <button 
              onClick={() => window.location.href = '/assignments'}
              style={{
                background: '#f8f9fa',
                border: '1px solid #e9ecef',
                padding: '12px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center'
              }}
              className="card-hover"
            >
              <FiUserCheck size={20} style={{ marginBottom: '8px', color: '#FFC72C' }} />
              <div style={{ fontSize: '12px', fontWeight: '500' }}>Assign Asset</div>
            </button>
            <button 
              onClick={() => window.location.href = '/asset-tracking'}
              style={{
                background: '#f8f9fa',
                border: '1px solid #e9ecef',
                padding: '12px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center'
              }}
              className="card-hover"
            >
              <FiMapPin size={20} style={{ marginBottom: '8px', color: '#006847' }} />
              <div style={{ fontSize: '12px', fontWeight: '500' }}>Track Assets</div>
            </button>
            <button 
              onClick={() => window.location.href = '/clearance'}
              style={{
                background: '#f8f9fa',
                border: '1px solid #e9ecef',
                padding: '12px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                textAlign: 'center'
              }}
              className="card-hover"
            >
              <FiCheckCircle size={20} style={{ marginBottom: '8px', color: '#DE3C1B' }} />
              <div style={{ fontSize: '12px', fontWeight: '500' }}>Staff Clearance</div>
            </button>
          </div>
        </div>
      </div>

      {/* Schedule Event Modal */}
      {showScheduleModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(4px)'
        }} onClick={() => setShowScheduleModal(false)}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '24px',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: '20px', color: '#1E2A3A' }}>Schedule Event</h3>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500' }}>Event Title *</label>
              <input
                type="text"
                value={scheduleEvent.title}
                onChange={(e) => setScheduleEvent({ ...scheduleEvent, title: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #e9ecef',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
                placeholder="e.g., Asset Verification Exercise"
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500' }}>Date *</label>
                <input
                  type="date"
                  value={scheduleEvent.date}
                  onChange={(e) => setScheduleEvent({ ...scheduleEvent, date: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500' }}>Time</label>
                <input
                  type="time"
                  value={scheduleEvent.time}
                  onChange={(e) => setScheduleEvent({ ...scheduleEvent, time: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    border: '1px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500' }}>Description</label>
              <textarea
                value={scheduleEvent.description}
                onChange={(e) => setScheduleEvent({ ...scheduleEvent, description: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #e9ecef',
                  borderRadius: '8px',
                  fontSize: '14px',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                placeholder="Event details..."
              />
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowScheduleModal(false)}
                style={{
                  padding: '10px 20px',
                  background: '#f8f9fa',
                  border: '1px solid #e9ecef',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleScheduleEvent}
                style={{
                  padding: '10px 20px',
                  background: '#006847',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;