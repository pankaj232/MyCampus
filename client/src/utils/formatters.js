export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export const getProgressPercent = (raised, goal) =>
  Math.min(Math.round((raised / goal) * 100), 100);

export const EVENT_CATEGORIES = [
  'Hackathon',
  'Workshop',
  'Sports',
  'Cultural',
  'Seminar',
  'Club Event',
  'Competition',
];

export const CAMPAIGN_CATEGORIES = [
  'Sports Team',
  'Hackathon',
  'Club Activity',
  'Cultural Fest',
  'Medical Emergency',
  'Scholarship Support',
];

export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  active: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-blue-100 text-blue-800',
};
