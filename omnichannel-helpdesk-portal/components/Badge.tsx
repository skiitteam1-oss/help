
import React from 'react';
import { TokenStatus, Priority } from '../types';

interface BadgeProps {
  type: 'status' | 'priority';
  value: TokenStatus | Priority;
}

const Badge: React.FC<BadgeProps> = ({ type, value }) => {
  const getStyles = () => {
    switch (value) {
      case TokenStatus.OPEN: return 'bg-blue-100 text-blue-700 border-blue-200';
      case TokenStatus.IN_PROGRESS: return 'bg-amber-100 text-amber-700 border-amber-200';
      case TokenStatus.CLOSED: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case Priority.LOW: return 'bg-slate-100 text-slate-600 border-slate-200';
      case Priority.MEDIUM: return 'bg-indigo-100 text-indigo-600 border-indigo-200';
      case Priority.HIGH: return 'bg-orange-100 text-orange-600 border-orange-200';
      case Priority.URGENT: return 'bg-rose-100 text-rose-600 border-rose-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getLabel = () => {
    return value.replace('_', ' ');
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStyles()}`}>
      {getLabel()}
    </span>
  );
};

export default Badge;
