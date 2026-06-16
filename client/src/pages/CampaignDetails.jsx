import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getCampaignById, donateToCampaign, completeCampaign, deleteCampaign } from '../services/campaignService';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import ProgressBar from '../components/ProgressBar';
import Alert from '../components/Alert';
import { formatDate, formatCurrency, STATUS_COLORS } from '../utils/formatters';

const CampaignDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [donating, setDonating] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchCampaign = async () => {
    try {
      const { data } = await getCampaignById(id);
      setCampaign(data.data);
    } catch {
      setMessage({ type: 'error', text: 'Campaign not found' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    setDonating(true);
    try {
      await donateToCampaign(id, Number(amount));
      setMessage({ type: 'success', text: 'Thank you for your donation!' });
      setAmount('');
      await fetchCampaign();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Donation failed' });
    } finally {
      setDonating(false);
    }
  };

  const handleComplete = async () => {
    if (!window.confirm('Complete this campaign? All raised funds will be transferred to your account balance.')) return;
    setCompleting(true);
    try {
      const { data } = await completeCampaign(id);
      setMessage({ type: 'success', text: data.message || 'Campaign completed successfully!' });
      await fetchCampaign();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to complete campaign' });
    } finally {
      setCompleting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this campaign?')) return;
    try {
      await deleteCampaign(id);
      navigate('/campaigns');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!campaign) return <div className="page-container"><Alert type="error" message="Campaign not found" /></div>;

  const isCreator = user && String(campaign.creator?._id || campaign.creator) === String(user._id);
  const canDonate = campaign.status === 'active' && new Date() <= new Date(campaign.deadline);
  const canComplete = isCreator && campaign.status === 'active';

  return (
    <div className="page-container">
      <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl bg-gray-100">
            {campaign.imageUrl ? (
              <img src={campaign.imageUrl} alt={campaign.title} className="aspect-video w-full object-cover" />
            ) : (
              <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200 text-6xl">
                💰
              </div>
            )}
          </div>
          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                {campaign.category}
              </span>
              <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[campaign.status]}`}>
                {campaign.status}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{campaign.title}</h1>
            <p className="mt-4 whitespace-pre-wrap text-gray-600">{campaign.description}</p>
          </div>

          {campaign.recentDonations?.length > 0 && (
            <div className="mt-8 card">
              <h3 className="mb-4 text-lg font-semibold">Recent Contributors</h3>
              <div className="divide-y">
                {campaign.recentDonations.map((d) => (
                  <div key={d._id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{d.donor.name}</p>
                      <p className="text-sm text-gray-500">{d.donor.department}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">{formatCurrency(d.amount)}</p>
                      <p className="text-xs text-gray-400">{formatDate(d.donatedAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card space-y-4">
            <ProgressBar raised={campaign.raisedAmount} goal={campaign.goalAmount} />
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary-600">{formatCurrency(campaign.raisedAmount)}</p>
                <p className="text-xs text-gray-500">Raised</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(campaign.goalAmount)}</p>
                <p className="text-xs text-gray-500">Goal</p>
              </div>
            </div>
            <p className="text-sm text-gray-500">Deadline: {formatDate(campaign.deadline)}</p>
            <p className="text-sm text-gray-500">Created by: {campaign.creator?.name}</p>

            {canDonate && (
              <form onSubmit={handleDonate} className="space-y-3 border-t pt-4">
                <label className="block text-sm font-medium">Donation Amount (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  className="input-field"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
                <button type="submit" disabled={donating} className="btn-primary w-full">
                  {donating ? 'Processing...' : 'Donate Now'}
                </button>
              </form>
            )}

            {campaign.status === 'completed' && (
              <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">
                This campaign has been completed. Funds have been transferred to the creator.
              </p>
            )}

            {isCreator && (
              <div className="space-y-2 border-t pt-3">
                {canComplete && (
                  <button onClick={handleComplete} disabled={completing} className="btn-primary w-full">
                    {completing ? 'Completing...' : 'Complete Campaign'}
                  </button>
                )}
                {campaign.status !== 'completed' && (
                  <Link to={`/campaigns/${id}/edit`} className="btn-secondary w-full text-center">Edit Campaign</Link>
                )}
                <button onClick={handleDelete} className="btn-danger w-full">Delete Campaign</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;
