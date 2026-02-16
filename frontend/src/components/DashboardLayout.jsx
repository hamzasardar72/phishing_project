import VizEngine from './VizEngine';
import LoadingSpinner from './LoadingSpinner';
import useDataStore from '../store/useDataStore';
import { Layout, Plus } from 'lucide-react';

const DashboardLayout = () => {
    const { processedData, isLoading, columns } = useDataStore();
    const [charts, setCharts] = useState([
        { id: 'main-view', title: 'Primary Distribution' },
        { id: 'comparison-view', title: 'Secondary Perspective' }
    ]);

    if (isLoading && !processedData) return <LoadingSpinner size="lg" />;
    if (!processedData) return (
        <div className="glass-card p-12 rounded-3xl text-center border-dashed border-2 border-slate-800">
            <Layout className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 text-sm italic">Add data to the engine to activate visualization workspace.</p>
        </div>
    );

    const addChart = () => {
        setCharts([...charts, { id: `chart-${Date.now()}`, title: 'New Analysis' }]);
    };

    const removeChart = (id) => {
        setCharts(charts.filter(c => c.id !== id));
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-slate-400 font-bold uppercase text-xs tracking-widest">
                    <Layout className="w-4 h-4" />
                    Multi-Chart Workspace
                </div>
                <button
                    onClick={addChart}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-xs font-bold transition-all flex items-center gap-2"
                >
                    <Plus className="w-3 h-3" />
                    Expand Analysis
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                {charts.map((chart) => (
                    <div key={chart.id} className="relative h-full">
                        <VizEngine
                            data={processedData.cleaned_rows}
                            columns={columns}
                            title={chart.title}
                            insights={processedData.ml_insights}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DashboardLayout;
