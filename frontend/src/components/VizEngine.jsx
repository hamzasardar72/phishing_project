import React, { useState, useMemo } from 'react';
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, ScatterChart, Scatter,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';
import {
    Settings, Maximize2, Download, Filter,
    BarChart2, LineChart as LineIcon, PieChart as PieIcon, ScatterChart as ScatterIcon,
    ChevronDown, X
} from 'lucide-react';
import { exportToCSV } from '../utils/exportUtils';

const VizEngine = ({ data, columns, title, insights }) => {
    const [chartType, setChartType] = useState('bar');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState({});
    const [activeCols, setActiveCols] = useState({
        x: columns[0]?.id || '',
        y: columns.find(c => c.type === 'Number')?.id || columns[1]?.id || ''
    });

    // Filter logic
    const filteredData = useMemo(() => {
        return data.filter(row => {
            return Object.entries(filters).every(([colId, value]) => {
                if (!value) return true;
                return String(row[colId]).toLowerCase().includes(String(value).toLowerCase());
            });
        });
    }, [data, filters]);

    const COLORS = ['#0ea5e9', '#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f59e0b'];

    const renderChart = () => {
        const ChartComp = chartType === 'line' ? LineChart : (chartType === 'scatter' ? ScatterChart : BarChart);

        if (chartType === 'pie') {
            const pieData = filteredData.reduce((acc, row) => {
                const key = row[activeCols.x] || 'Other';
                const found = acc.find(item => item.name === key);
                if (found) found.value += 1;
                else acc.push({ name: key, value: 1 });
                return acc;
            }, []);

            return (
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                            {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            );
        }

        return (
            <ResponsiveContainer width="100%" height="100%">
                <ChartComp data={filteredData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey={activeCols.x} stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    />
                    {chartType === 'bar' && <Bar dataKey={activeCols.y} fill="#0ea5e9" radius={[4, 4, 0, 0]} />}
                    {chartType === 'line' && <Line type="monotone" dataKey={activeCols.y} stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />}
                    {chartType === 'scatter' && <Scatter dataKey={activeCols.y} fill="#0ea5e9" />}
                </ChartComp>
            </ResponsiveContainer>
        );
    };

    return (
        <div className="glass-card p-6 rounded-3xl h-full flex flex-col relative overflow-hidden group/viz">
            {/* Header Controls */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-bold font-outfit text-slate-100">{title}</h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">Active Insight Engine</p>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex bg-slate-900/80 p-1 rounded-lg border border-slate-800">
                        <button onClick={() => setChartType('bar')} className={`p-1.5 rounded ${chartType === 'bar' ? 'bg-primary-600' : 'hover:bg-slate-800'}`}><BarChart2 className="w-4 h-4" /></button>
                        <button onClick={() => setChartType('line')} className={`p-1.5 rounded ${chartType === 'line' ? 'bg-primary-600' : 'hover:bg-slate-800'}`}><LineIcon className="w-4 h-4" /></button>
                        <button onClick={() => setChartType('pie')} className={`p-1.5 rounded ${chartType === 'pie' ? 'bg-primary-600' : 'hover:bg-slate-800'}`}><PieIcon className="w-4 h-4" /></button>
                        <button onClick={() => setChartType('scatter')} className={`p-1.5 rounded ${chartType === 'scatter' ? 'bg-primary-600' : 'hover:bg-slate-800'}`}><ScatterIcon className="w-4 h-4" /></button>
                    </div>

                    <button onClick={() => setIsFilterOpen(!isFilterOpen)} className={`p-2 rounded-lg border border-slate-800 ${isFilterOpen ? 'bg-slate-800 border-primary-500' : 'bg-slate-900/80 hover:bg-slate-800'}`}><Filter className="w-4 h-4" /></button>
                    <button onClick={() => exportToCSV(filteredData, `${title}.csv`)} className="p-2 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 rounded-lg"><Download className="w-4 h-4" /></button>
                </div>
            </div>

            {isFilterOpen && (
                <div className="mb-6 p-4 bg-slate-900/50 rounded-xl border border-slate-800 flex flex-wrap gap-4 animate-in fade-in slide-in-from-top-2">
                    {columns.map(col => (
                        <div key={col.id} className="flex flex-col gap-1">
                            <label className="text-[10px] text-slate-500 font-bold uppercase">{col.name}</label>
                            <input
                                className="bg-slate-800 text-xs rounded border border-slate-700 px-2 py-1 focus:ring-1 focus:ring-primary-500 outline-none"
                                placeholder="Filter..."
                                onChange={(e) => setFilters(prev => ({ ...prev, [col.id]: e.target.value }))}
                            />
                        </div>
                    ))}
                    <button onClick={() => { setFilters({}); setIsFilterOpen(false) }} className="self-end p-1.5 text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
            )}

            <div className="flex-1 min-h-[300px]">
                {renderChart()}
            </div>

            {forecast && (
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 animate-in fade-in slide-in-from-top-1">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-primary-400 font-bold text-xs uppercase">
                            <TrendingUp className="w-4 h-4" />
                            AI Forecast & Analytics
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="px-2 py-0.5 bg-slate-800 rounded text-[10px] font-mono text-slate-400">
                                R²: {(forecast.accuracy * 100).toFixed(1)}%
                            </div>
                            <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${forecast.confidence > 0.8 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                {forecast.confidence > 0.8 ? 'High Confidence' : 'Low Confidence'}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {forecast.times.map((time, idx) => (
                            <div key={idx} className="flex justify-between items-center text-xs border-b border-slate-800/50 pb-2 last:border-0">
                                <span className="text-slate-500">{time}</span>
                                <span className="font-mono text-emerald-400 font-bold">{forecast.values[idx].toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    {forecast.data_points < 10 && (
                        <div className="mt-4 p-2 bg-amber-500/5 border border-amber-500/20 rounded-lg flex gap-2">
                            <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5" />
                            <span className="text-[10px] text-amber-500/80 leading-tight">
                                Accuracy may improve with more data points. Current volume: {forecast.data_points}/10 (Min recommended).
                            </span>
                        </div>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                        <div className="text-[10px] font-bold text-slate-500">Growth Projection</div>
                        <div className={`text-sm font-bold ${forecast.growth_rate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {forecast.growth_rate >= 0 ? '↑' : '↓'} {Math.abs(forecast.growth_rate).toFixed(2)} / unit
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VizEngine;
