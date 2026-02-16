import React, { useEffect } from 'react';
import SchemaBuilder from './components/SchemaBuilder';
import DataGrid from './components/DataGrid';
import DashboardLayout from './components/DashboardLayout';
import AIPrompt from './components/AIPrompt';
import ReportView from './components/ReportView';
import AIAssistant from './components/AIAssistant';
import useDataStore from './store/useDataStore';
import useTheme from './hooks/useTheme';
import { Database, LayoutDashboard, DatabaseZap, Sun, Moon, FileText, Sparkles as SparklesIcon, AlertCircle, X } from 'lucide-react';

function App() {
    const { triggerProcess, loadData, error, clearError } = useDataStore();
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        loadData();
    }, []);

    return (
        <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-950 text-slate-50' : 'bg-slate-50 text-slate-900'}`}>

            {/* Global Error Toast */}
            {error && (
                <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top-4">
                    <div className="bg-rose-500 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-4">
                        <AlertCircle className="w-5 h-5" />
                        <span className="text-sm font-bold">{error}</span>
                        <button onClick={clearError} className="p-1 hover:bg-white/10 rounded-lg">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
            <header className="max-w-7xl mx-auto py-8 px-4 md:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-primary-600 rounded-xl shadow-lg shadow-primary-500/20">
                            <DatabaseZap className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight font-outfit">
                            Intelli<span className="text-primary-400">Vista</span>
                        </h1>
                    </div>
                    <p className="text-slate-500 max-w-lg">
                        High-performance AI data engine with interactive visualization grid and predictive forecasting.
                    </p>
                </div>

                <nav className="flex flex-col gap-3">
                    <button className="flex items-center gap-3 w-full px-4 py-3 bg-primary-600 rounded-xl font-bold transition-all interactive-scale shadow-lg shadow-primary-500/20">
                        <LayoutDashboard className="w-5 h-5" />
                        AI Analytics
                    </button>
                    <button className="flex items-center gap-3 w-full px-4 py-3 hover:bg-slate-900 rounded-xl font-bold text-slate-400 hover:text-white transition-all interactive-scale">
                        <DatabaseZap className="w-5 h-5" />
                        Data Core
                    </button>
                    <button className="flex items-center gap-3 w-full px-4 py-3 hover:bg-slate-900 rounded-xl font-bold text-slate-400 hover:text-white transition-all interactive-scale">
                        <FileText className="w-5 h-5" />
                        Reports
                    </button>
                </nav>

                <div className="flex gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-3 glass rounded-2xl hover:bg-slate-800/20 transition-all border-slate-800/50"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-primary-600" />}
                    </button>

                    <div className="flex flex-col items-center glass px-6 py-3 rounded-2xl border-slate-800/50">
                        <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Engine Status</span>
                        <div className={`flex items-center gap-2 font-mono text-xs ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}>
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            OPERATIONAL
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto pb-20 px-4 md:px-8 space-y-24 text-slate-900 dark:text-slate-50">
                <section>
                    <AIPrompt />
                </section>

                <section>
                    <div className="flex items-center gap-2 mb-6 text-slate-400">
                        <Database className="w-4 h-4" />
                        <h2 className="text-xs tracking-widest font-bold font-mono">1. Configure Schema</h2>
                    </div>
                    <SchemaBuilder />
                </section>

                <section>
                    <div className="flex items-center gap-2 mb-6 text-slate-400">
                        <LayoutDashboard className="w-4 h-4" />
                        <h2 className="text-xs tracking-widest font-bold font-mono">2. Advanced Insights Dashboard</h2>
                    </div>
                    <div className="space-y-12">
                        <div className="xl:h-[600px]">
                            <DataGrid />
                        </div>
                        <DashboardLayout />
                    </div>
                </section>

                <section>
                    <div className="flex items-center gap-2 mb-6 text-slate-400">
                        <FileText className="w-4 h-4" />
                        <h2 className="text-xs tracking-widest font-bold font-mono">3. Executive Intelligence Report</h2>
                    </div>
                    <ReportView />
                </section>
            </main>

            <AIAssistant />

            <footer className="max-w-7xl mx-auto mt-20 pt-8 border-t border-slate-900 text-center text-slate-600 text-xs">
                &copy; 2026 IntelliVista Engine • Powered by Gemini Advanced Agentic Coding
            </footer>
        </div>
    );
}

export default App;
