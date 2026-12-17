import React from 'react';

export const ProgressBar = ({
  percentage = 0,
  color,
  height = 'h-2',
  showLabel = false,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
          <span className="text-slate-500 dark:text-slate-400">Progress</span>
          <span className="text-slate-800 dark:text-slate-200">{clamped}%</span>
        </div>
      )}
      <div
        className={`w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ${height}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{
            width: `${clamped}%`,
            backgroundColor: color || '#7c3aed',
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
