import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { updateProfile, withdraw } from '../services/authService';
import Alert from '../components/Alert';
import { formatCurrency } from '../utils/formatters';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    year: user?.year || '',
  });
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await updateProfile({ ...form, year: Number(form.year) });
      updateUser(data.data);
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setWithdrawing(true);
    try {
      const { data } = await withdraw(Number(withdrawAmount));
      updateUser(data.data);
      setMessage({ type: 'success', text: data.message || 'Withdrawal successful' });
      setWithdrawAmount('');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Withdrawal failed' });
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <div className="page-container max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Profile</h1>

      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-600">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user?.name}</h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700 capitalize">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <h3 className="mb-2 font-semibold">Account Balance</h3>
        <p className="text-3xl font-bold text-green-600">{formatCurrency(user?.accountBalance || 0)}</p>
        <p className="mt-1 text-sm text-gray-500">
          Funds from completed campaigns are added here. Withdraw anytime.
        </p>

        <form onSubmit={handleWithdraw} className="mt-4 space-y-3 border-t pt-4">
          <label className="block text-sm font-medium">Withdraw Amount (₹)</label>
          <input
            type="number"
            required
            min={1}
            max={user?.accountBalance || 0}
            className="input-field"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            placeholder="Enter amount"
            disabled={!user?.accountBalance}
          />
          <button
            type="submit"
            disabled={withdrawing || !user?.accountBalance}
            className="btn-primary"
          >
            {withdrawing ? 'Processing...' : 'Withdraw'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="mb-4 font-semibold">Edit Profile</h3>
        <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Full Name</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Department</label>
              <input
                className="input-field"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Year</label>
              <select
                className="input-field"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                required
              >
                {[1, 2, 3, 4, 5].map((y) => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
