import React from 'react';

const LoadingSpinner = ({ size = 'md', color = 'primary' }) => {
    const sizeClasses = {
        sm: 'w-4 h-4 border-2',
        md: 'w-8 h-8 border-3',
        lg: 'w-12 h-12 border-4'
    };

    const colorClasses = {
        primary: 'border-primary-500/20 border-t-primary-500',
        emerald: 'border-emerald-500/20 border-t-emerald-500',
        slate: 'border-slate-700/20 border-t-slate-500'
    };

    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-4">
            <div className={`rounded-full animate-spin ${sizeClasses[size]} ${colorClasses[color]} border-solid`} />
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold animate-pulse">
                Engine Processing...
            </span>
        </div>
    );
};

export default LoadingSpinner;
