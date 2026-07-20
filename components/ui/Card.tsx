import React, { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
}

export default function Card({
  children,
  className = '',
  title,
  subtitle,
  headerAction,
}: CardProps) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden ${className}`}>
      {(title || subtitle || headerAction) && (
        <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between gap-4 flex-wrap bg-gray-50/50">
          <div>
            {title && <h3 className="text-lg font-bold text-gray-900 leading-tight">{title}</h3>}
            {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}
