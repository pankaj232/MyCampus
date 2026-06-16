import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getStudentDashboard } from '../services/dashboardService';
import StatCard from '../components/StatCard';
import EventCard from '../components/EventCard';
import CampaignCard from '../components/CampaignCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/formatters';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data: res } = await getStudentDashboard();
        setData(res.data);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;
  if (!data) return <div className="page-container text-center text-gray-500">Failed to load dashboard</div>;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'events', label: 'My Events' },
    { id: 'registered', label: 'Registered' },
    { id: 'campaigns', label: 'My Campaigns' },
    { id: 'donations', label: 'Donations' },
  ];

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="mt-1 text-gray-500">Your campus activity at a glance</p>
        </div>
        <div className="flex gap-2">
          <Link to="/events/create" className="btn-primary text-sm">+ Event</Link>
          <Link to="/campaigns/create" className="btn-secondary text-sm">+ Campaign</Link>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Events Created" value={data.eventStats.totalCreated} icon="🎉" color="primary" />
        <StatCard label="Events Registered" value={data.eventStats.totalRegistered} icon="📝" color="blue" />
        <StatCard label="Campaigns Created" value={data.campaignStats.totalCreated} icon="💰" color="green" />
        <StatCard label="Total Donated" value={formatCurrency(data.totalDonated)} icon="❤️" color="red" />
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto border-b">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h3 className="mb-4 font-semibold">Event Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Total Created</span><span className="font-medium">{data.eventStats.totalCreated}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Approved</span><span className="font-medium text-green-600">{data.eventStats.approved}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Pending</span><span className="font-medium text-yellow-600">{data.eventStats.pending}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Registered For</span><span className="font-medium">{data.eventStats.totalRegistered}</span></div>
            </div>
          </div>
          <div className="card">
            <h3 className="mb-4 font-semibold">Campaign Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Total Created</span><span className="font-medium">{data.campaignStats.totalCreated}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Active</span><span className="font-medium text-green-600">{data.campaignStats.active}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Completed</span><span className="font-medium text-blue-600">{data.campaignStats.completed}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Total Raised</span><span className="font-medium">{formatCurrency(data.campaignStats.totalRaised)}</span></div>
            </div>
          </div>
        </div>
      )}

      {tab === 'events' && (
        data.eventsCreated.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No events created yet</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.eventsCreated.map((e) => <EventCard key={e._id} event={e} />)}
          </div>
        )
      )}

      {tab === 'registered' && (
        data.eventsRegistered.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No event registrations yet</p>
        ) : (
          <div className="space-y-3">
            {data.eventsRegistered.map((r) => (
              <Link key={r._id} to={`/events/${r.event._id}`} className="card flex items-center justify-between hover:border-primary-200">
                <div>
                  <p className="font-medium">{r.event.title}</p>
                  <p className="text-sm text-gray-500">{formatDate(r.event.date)} · {r.event.venue}</p>
                </div>
                <span className="text-xs text-gray-400">Registered {formatDate(r.registeredAt)}</span>
              </Link>
            ))}
          </div>
        )
      )}

      {tab === 'campaigns' && (
        data.campaignsCreated.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No campaigns created yet</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.campaignsCreated.map((c) => <CampaignCard key={c._id} campaign={c} />)}
          </div>
        )
      )}

      {tab === 'donations' && (
        data.donationsMade.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No donations made yet</p>
        ) : (
          <div className="space-y-3">
            {data.donationsMade.map((d) => (
              <Link key={d._id} to={`/campaigns/${d.campaign._id}`} className="card flex items-center justify-between hover:border-primary-200">
                <div>
                  <p className="font-medium">{d.campaign.title}</p>
                  <p className="text-sm text-gray-500">{d.campaign.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-green-600">{formatCurrency(d.amount)}</p>
                  <p className="text-xs text-gray-400">{formatDate(d.donatedAt)}</p>
                </div>
              </Link>
            ))}
          </div>
        )
      )}
    </div>
  );
};

export default StudentDashboard;
