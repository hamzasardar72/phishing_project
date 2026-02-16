import { create } from 'zustand';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const useDataStore = create((set, get) => ({
    columns: [],
    rows: [],
    processedData: null,
    isLoading: false,
    error: null,

    setError: (msg) => set({ error: msg }),
    clearError: () => set({ error: null }),

    loadData: async () => {
        set({ isLoading: true });
        try {
            const response = await axios.get(`${API_BASE_URL}/load`);
            if (response.data) {
                set({
                    columns: response.data.schema_definition.columns || [],
                    rows: response.data.rows || []
                });
                if (response.data.rows?.length > 0) get().triggerProcess();
            }
        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            set({ isLoading: false });
        }
    },

    saveData: async () => {
        const { columns, rows } = get();
        try {
            await axios.post(`${API_BASE_URL}/save`, {
                schema_definition: { columns },
                rows
            });
        } catch (error) {
            console.error("Failed to save data", error);
        }
    },

    addColumn: (name, type) => {
        const newCol = { id: `col_${Date.now()}`, name, type };
        set((state) => ({ columns: [...state.columns, newCol] }));
        get().saveData();
        get().triggerProcess();
    },

    updateColumn: (id, name, type) => {
        set((state) => ({
            columns: state.columns.map(c => c.id === id ? { ...c, name, type } : c)
        }));
        get().saveData();
        get().triggerProcess();
    },

    deleteColumn: (id) => {
        set((state) => ({
            columns: state.columns.filter(c => c.id !== id),
            rows: state.rows.map(row => {
                const newData = { ...row.data };
                delete newData[id];
                return { ...row, data: newData };
            })
        }));
        get().saveData();
        get().triggerProcess();
    },

    addRow: () => {
        const newRow = { id: `${Date.now()}`, data: {} };
        set((state) => ({ rows: [...state.rows, newRow] }));
        get().saveData();
    },

    updateRowData: (rowId, colId, value) => {
        set((state) => ({
            rows: state.rows.map(r => r.id === rowId ? { ...r, data: { ...r.data, [colId]: value } } : r)
        }));
        get().saveData();
    },

    deleteRow: (id) => {
        set((state) => ({ rows: state.rows.filter(r => r.id !== id) }));
        get().saveData();
        get().triggerProcess();
    },

    recommendation: null,

    getRecommendation: async (query) => {
        const { columns, rows } = get();
        set({ isLoading: true });
        try {
            const response = await axios.post(`${API_BASE_URL}/recommend`, {
                query,
                schema_definition: { columns },
                rows
            });
            set({ recommendation: response.data, isLoading: false });
        } catch (error) {
            console.error("Recommendation failed", error);
            set({ isLoading: false });
        }
    },

    triggerProcess: async () => {
        const { columns, rows } = get();
        if (rows.length === 0) {
            set({ processedData: null });
            return;
        }

        set({ isLoading: true, error: null });
        try {
            const response = await axios.post(`${API_BASE_URL}/process`, {
                schema_definition: { columns },
                rows
            });
            set({ processedData: response.data, isLoading: false, error: null });
        } catch (error) {
            console.error("Processing failed", error);
            set({ error: "Intelligence Engine connection failed.", isLoading: false });
        }
    }
}));

export default useDataStore;
