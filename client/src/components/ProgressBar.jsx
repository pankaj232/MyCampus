import { getProgressPercent } from '../utils/formatters';

const ProgressBar = ({ raised, goal, showLabel = true }) => {
  const percent = getProgressPercent(raised, goal);

  return (
    <div>
      {showLabel && (
        <div className="mb-1 flex justify-between text-sm">
          <span className="font-medium text-primary-600">{percent}% funded</span>
          <span className="text-gray-500">
            {raised?.toLocaleString()} / {goal?.toLocaleString()}
          </span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
