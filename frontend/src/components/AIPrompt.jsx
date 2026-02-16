import React, { useState } from 'react';
import useDataStore from '../store/useDataStore';
import { Sparkles, Send, MessageCircle, AlertCircle } from 'lucide-react';

const AIPrompt = () => {
    const [query, setQuery] = useState('');
    const { getRecommendation, recommendation, isLoading, rows } = useDataStore();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim() && rows.length > 0) {
            getRecommendation(query);
        }
    };

    return (
        <div className="p-6 glass-card rounded-2xl mb-8 border-primary-500/20">
            <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h2 className="text-xl font-bold font-outfit">AI Assistant</h2>
            </div>

            <form onSubmit={handleSubmit} className="relative mb-4">
                <input
                    disabled={isLoading || rows.length === 0}
                    className="w-full bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-4 pr-12 focus:ring-2 focus:ring-primary-500 outline-none transition-all placeholder:text-slate-600 disabled:opacity-50"
                    placeholder={rows.length === 0 ? "Add some data first to ask insights..." : "e.g., 'Show me the correlation between price and demand' or 'What is the trend?'"}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button
                    disabled={isLoading || !query.trim() || rows.length === 0}
                    className="absolute right-2 top-2 p-2 bg-primary-600 hover:bg-primary-500 rounded-lg text-white disabled:opacity-50 disabled:bg-slate-800 transition-all"
                >
                    <Send className="w-5 h-5" />
                </button>
            </form>

            {recommendation && (
                <div className="bg-primary-950/30 border border-primary-500/20 p-4 rounded-xl animate-in fade-in slide-in-from-top-2">
                    <div className="flex gap-3">
                        <div className="mt-1 p-2 bg-primary-900/50 rounded-lg h-fit">
                            <MessageCircle className="w-4 h-4 text-primary-400" />
                        </div>
                        <div>
                            <div className="text-xs uppercase font-bold text-primary-500 mb-1 tracking-widest">AI Reasoning</div>
                            <p className="text-slate-300 text-sm leading-relaxed">
                                {recommendation.reasoning}
                            </p>
                            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-primary-500/10 rounded-full border border-primary-500/20 text-[10px] font-bold text-primary-400 uppercase">
                                Dynamic Viz: {recommendation.chart_type} Chart
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {rows.length === 0 && (
                <div className="flex items-center gap-2 text-xs text-amber-500/80 mt-2">
                    <AlertCircle className="w-3 h-3" />
                    Please add at least one row of data to enable AI insights.
                </div>
            )}
        </div>
    );
};

export default AIPrompt;
