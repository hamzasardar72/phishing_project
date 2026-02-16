import React, { useState } from 'react';
import useDataStore from '../store/useDataStore';
import { Plus, Trash2, Settings2, X, Check } from 'lucide-react';

const SchemaBuilder = () => {
    const { columns, addColumn, deleteColumn, updateColumn } = useDataStore();
    const [isAdding, setIsAdding] = useState(false);
    const [newCol, setNewCol] = useState({ name: '', type: 'String' });

    const handleAdd = () => {
        if (newCol.name) {
            addColumn(newCol.name, newCol.type);
            setNewCol({ name: '', type: 'String' });
            setIsAdding(false);
        }
    };

    return (
        <div className="p-6 glass-card rounded-2xl mb-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Settings2 className="w-5 h-5 text-primary-400" />
                    Data Schema
                </h2>
                <button
                    onClick={() => setIsAdding(true)}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 px-4 py-2 rounded-lg transition-all"
                >
                    <Plus className="w-4 h-4" />
                    Add Column
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {columns.map((col) => (
                    <div key={col.id} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 group relative">
                        <button
                            onClick={() => deleteColumn(col.id)}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-400 transition-all"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="text-sm text-slate-400 mb-1">{col.type}</div>
                        <input
                            className="bg-transparent font-medium focus:ring-1 focus:ring-primary-500 rounded px-1 -ml-1 w-full"
                            defaultValue={col.name}
                            onBlur={(e) => updateColumn(col.id, e.target.value, col.type)}
                        />
                    </div>
                ))}

                {isAdding && (
                    <div className="bg-primary-900/20 p-4 rounded-xl border border-primary-500/50 flex flex-col gap-3">
                        <input
                            autoFocus
                            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                            placeholder="Column Name"
                            value={newCol.name}
                            onChange={e => setNewCol({ ...newCol, name: e.target.value })}
                        />
                        <select
                            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                            value={newCol.type}
                            onChange={e => setNewCol({ ...newCol, type: e.target.value })}
                        >
                            <option>String</option>
                            <option>Number</option>
                            <option>Date</option>
                            <option>Boolean</option>
                        </select>
                        <div className="flex gap-2 justify-end">
                            <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-800 rounded-lg"><X className="w-4 h-4" /></button>
                            <button onClick={handleAdd} className="p-2 bg-primary-600 rounded-lg hover:bg-primary-500"><Check className="w-4 h-4" /></button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SchemaBuilder;
