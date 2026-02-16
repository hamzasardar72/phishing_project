import React from 'react';
import useDataStore from '../store/useDataStore';
import { Plus, Trash2, Table as TableIcon } from 'lucide-react';

const DataGrid = () => {
    const { columns, rows, addRow, updateRowData, deleteRow } = useDataStore();

    return (
        <div className="p-6 glass-card rounded-2xl">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <TableIcon className="w-5 h-5 text-primary-400" />
                    Data Entry
                </h2>
                <button
                    onClick={addRow}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 rounded-lg transition-all"
                >
                    <Plus className="w-4 h-4" />
                    Add Row
                </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-900">
                            <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400 w-16">#</th>
                            {columns.map(col => (
                                <th key={col.id} className="px-4 py-3 text-xs font-semibold uppercase text-slate-400 min-w-[200px]">
                                    {col.name}
                                    <span className="ml-2 py-0.5 px-1.5 bg-slate-800 text-[10px] rounded text-slate-500 normal-case">{col.type}</span>
                                </th>
                            ))}
                            <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400 w-16"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {rows.map((row, idx) => (
                            <tr key={row.id} className="hover:bg-slate-800/30 transition-colors group">
                                <td className="px-4 py-3 text-slate-500 font-mono text-sm">{idx + 1}</td>
                                {columns.map(col => (
                                    <td key={`${row.id}-${col.id}`} className="px-1 py-1">
                                        <input
                                            type={col.type === 'Number' ? 'number' : col.type === 'Date' ? 'date' : 'text'}
                                            className="w-full bg-transparent px-3 py-2 focus:bg-slate-900/50 focus:ring-1 focus:ring-primary-500 outline-none rounded transition-all"
                                            value={row.data[col.id] || ''}
                                            onChange={(e) => updateRowData(row.id, col.id, e.target.value)}
                                        />
                                    </td>
                                ))}
                                <td className="px-4 py-3">
                                    <button
                                        onClick={() => deleteRow(row.id)}
                                        className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-red-400 transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {rows.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-xl mt-4">
                    <TableIcon className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                    <p className="text-slate-500 text-sm font-medium">Your data engine is empty.</p>
                    <p className="text-slate-600 text-[10px] uppercase tracking-widest font-bold mt-1">Click "Add Row" to begin ingesting data</p>
                </div>
            )}
        </div>
    );
};

export default DataGrid;
