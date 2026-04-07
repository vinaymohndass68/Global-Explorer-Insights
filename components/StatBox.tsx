
import React from 'react';

interface StatBoxProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: React.ReactNode;
}

const StatBox: React.FC<StatBoxProps> = ({ label, value, subValue, icon }) => (
  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
    {icon && <div className="p-2 bg-white rounded-lg shadow-sm">{icon}</div>}
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <div className="flex items-baseline gap-2">
        <p className="text-xl font-bold text-slate-900">{value}</p>
        {subValue && <span className="text-xs text-slate-400">{subValue}</span>}
      </div>
    </div>
  </div>
);

export default StatBox;
