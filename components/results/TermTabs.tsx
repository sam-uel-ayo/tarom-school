import React from 'react';

interface TermTabsProps {
  activeTerm: number;
  onChange: (term: number) => void;
}

export default function TermTabs({ activeTerm, onChange }: TermTabsProps) {
  const terms = [
    { value: 1, label: 'First Term' },
    { value: 2, label: 'Second Term' },
    { value: 3, label: 'Third Term' },
  ];

  return (
    <div className="flex border-b border-gray-200 w-full mb-6">
      {terms.map((t) => {
        const isActive = activeTerm === t.value;
        return (
          <button
            key={t.value}
            type="button"
            onClick={() => onChange(t.value)}
            className={`flex-1 text-center py-3.5 text-sm font-bold border-b-2 transition-all ${
              isActive
                ? 'border-school-primary text-school-primary bg-school-primary/5 font-extrabold'
                : 'border-transparent text-gray-500 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
