import React from 'react';

export function Card({ children, className = '', hover = false }: { children: React.ReactNode; className?: string; hover?: boolean }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-6 transition-all duration-300 ${hover ? 'hover:shadow-md hover:border-red-100 hover:-translate-y-0.5' : ''} ${className}`}>
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-[#B91C1C] hover:bg-[#991B1B] text-white shadow-sm focus:ring-[#B91C1C]',
    secondary: 'bg-[#1F2937] hover:bg-[#111827] text-white shadow-sm focus:ring-[#1F2937]',
    accent: 'bg-[#EAB308] hover:bg-[#CA8A04] text-gray-900 shadow-sm focus:ring-[#EAB308]',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm focus:ring-red-500',
    outline: 'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 focus:ring-gray-300',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3.5 text-base',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {children}
    </button>
  );
}

export function Badge({ children, variant = 'gray' }: { children: React.ReactNode; variant?: 'red' | 'gold' | 'green' | 'yellow' | 'gray' | 'blue' }) {
  const variants = {
    red: 'bg-red-50 text-red-700 border border-red-200',
    gold: 'bg-amber-50 text-amber-700 border border-amber-200',
    green: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    yellow: 'bg-yellow-50 text-yellow-800 border border-yellow-200',
    gray: 'bg-gray-100 text-gray-700 border border-gray-200',
    blue: 'bg-blue-50 text-blue-700 border border-blue-200',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider ${variants[variant]}`}>
      {children}
    </span>
  );
}

export function Input({ label, error, className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <div className="space-y-1.5 w-full">
      {label && <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">{label}</label>}
      <input
        className={`w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#B91C1C] focus:border-transparent transition-all ${error ? 'border-red-500 focus:ring-red-500' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 rounded-xl ${className}`} />;
}

export function EmptyState({ title, description, icon }: { title: string; description: string; icon?: React.ReactNode }) {
  return (
    <div className="text-center py-16 px-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
      {icon && <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-xl bg-red-50 text-[#B91C1C] mb-4">{icon}</div>}
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 max-w-sm mx-auto">{description}</p>
    </div>
  );
}
