type ProgressBarProps = {
  value: number;
  label: string;
};

export const ProgressBar = ({ value, label }: ProgressBarProps) => {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-600">{safeValue}%</span>
      </div>
      <div
        className="h-2 rounded-full bg-slate-100"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeValue}
      >
        <div
          className="h-2 rounded-full bg-blue-600"
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
};
