import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';
import { formatDate, formatCurrency, STATUS_COLORS } from '../utils/formatters';

const CampaignCard = ({ campaign }) => (
  <Link
    to={`/campaigns/${campaign._id}`}
    className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
  >
    <div className="aspect-video overflow-hidden bg-gray-100">
      {campaign.imageUrl ? (
        <img
          src={campaign.imageUrl}
          alt={campaign.title}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200 text-4xl">
          💰
        </div>
      )}
    </div>
    <div className="p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
          {campaign.category}
        </span>
        {campaign.status && campaign.status !== 'active' && (
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[campaign.status]}`}>
            {campaign.status}
          </span>
        )}
      </div>
      <h3 className="mb-1 line-clamp-1 text-lg font-semibold text-gray-900 group-hover:text-primary-600">
        {campaign.title}
      </h3>
      <p className="mb-3 line-clamp-2 text-sm text-gray-500">{campaign.description}</p>
      <ProgressBar raised={campaign.raisedAmount} goal={campaign.goalAmount} />
      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
        <span>Goal: {formatCurrency(campaign.goalAmount)}</span>
        <span>Deadline: {formatDate(campaign.deadline)}</span>
      </div>
    </div>
  </Link>
);

export default CampaignCard;
