import { useState, useEffect } from 'react';
import { getAdminStats, approveEvent, approveCampaign, deleteContent } from '../services/adminService';
import { getEvents } from '../services/eventService';
import { getCampaigns } from '../services/campaignService';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { formatCurrency, formatDate, STATUS_COLORS } from '../utils/formatters';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingEvents, setPendingEvents] = useState([]);
  const [pendingCampaigns, setPendingCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [tab, setTab] = useState('overview');

  const fetchData = async () => {
    try {
      const [statsRes, eventsRes, campaignsRes] = await Promise.all([
        getAdminStats(),
        getEvents({ status: 'pending' }),
        getCampaigns({ status: 'pending' }),
      ]);
      setStats(statsRes.data.data);
      setPendingEvents(eventsRes.data.data);
      setPendingCampaigns(campaignsRes.data.data);
    } catch {
      setMessage({ type: 'error', text: 'Failed to load admin data' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApproveEvent = async (id, status) => {
    try {
      await approveEvent(id, status);
      setMessage({ type: 'success', text: `Event ${status}` });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  const handleApproveCampaign = async (id, status) => {
    try {
      await approveCampaign(id, status);
      setMessage({ type: 'success', text: `Campaign ${status}` });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Delete this ${type}?`)) return;
    try {
      await deleteContent(type, id);
      setMessage({ type: 'success', text: `${type} deleted` });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'events', label: `Pending Events (${pendingEvents.length})` },
    { id: 'campaigns', label: `Pending Campaigns (${pendingCampaigns.length})` },
  ];

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-gray-500">Manage platform content and view statistics</p>
      </div>

      <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />

      {stats && (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Students" value={stats.totalUsers} icon="👥" color="primary" />
          <StatCard label="Total Events" value={stats.totalEvents} icon="🎉" color="blue" />
          <StatCard label="Total Campaigns" value={stats.totalCampaigns} icon="💰" color="green" />
          <StatCard label="Total Raised" value={formatCurrency(stats.totalRaised)} icon="📈" color="yellow" />
        </div>
      )}

      <div className="mb-6 flex gap-2 overflow-x-auto border-b">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h3 className="mb-4 font-semibold">Platform Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span>Pending Events</span><span className="font-medium text-yellow-600">{stats.pendingEvents}</span></div>
              <div className="flex justify-between"><span>Approved Events</span><span className="font-medium text-green-600">{stats.approvedEvents}</span></div>
              <div className="flex justify-between"><span>Pending Campaigns</span><span className="font-medium text-yellow-600">{stats.pendingCampaigns}</span></div>
              <div className="flex justify-between"><span>Active Campaigns</span><span className="font-medium text-green-600">{stats.activeCampaigns}</span></div>
              <div className="flex justify-between"><span>Total Donations</span><span className="font-medium">{stats.totalDonations}</span></div>
              <div className="flex justify-between"><span>Total Registrations</span><span className="font-medium">{stats.totalRegistrations}</span></div>
            </div>
          </div>
          <div className="card">
            <h3 className="mb-4 font-semibold">Recent Activity</h3>
            <div className="space-y-3 text-sm">
              {stats.recentEvents?.slice(0, 3).map((e) => (
                <div key={e._id} className="flex justify-between">
                  <span>{e.title}</span>
                  <span className={`rounded px-2 py-0.5 text-xs ${STATUS_COLORS[e.status]}`}>{e.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'events' && (
        <div className="space-y-4">
          {pendingEvents.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No pending events</p>
          ) : (
            pendingEvents.map((event) => (
              <div key={event._id} className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold">{event.title}</h3>
                  <p className="text-sm text-gray-500">{event.category} · {formatDate(event.date)} · by {event.organizer?.name}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApproveEvent(event._id, 'approved')} className="btn-primary text-xs">Approve</button>
                  <button onClick={() => handleApproveEvent(event._id, 'rejected')} className="btn-secondary text-xs">Reject</button>
                  <button onClick={() => handleDelete('event', event._id)} className="btn-danger text-xs">Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'campaigns' && (
        <div className="space-y-4">
          {pendingCampaigns.length === 0 ? (
            <p className="text-center text-gray-500 py-8">No pending campaigns</p>
          ) : (
            pendingCampaigns.map((campaign) => (
              <div key={campaign._id} className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold">{campaign.title}</h3>
                  <p className="text-sm text-gray-500">
                    {campaign.category} · Goal: {formatCurrency(campaign.goalAmount)} · by {campaign.creator?.name}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleApproveCampaign(campaign._id, 'active')} className="btn-primary text-xs">Approve</button>
                  <button onClick={() => handleApproveCampaign(campaign._id, 'rejected')} className="btn-secondary text-xs">Reject</button>
                  <button onClick={() => handleDelete('campaign', campaign._id)} className="btn-danger text-xs">Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
