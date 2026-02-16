import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Sparkles, History, X } from 'lucide-react';
import useDataStore from '../store/useDataStore';

const AIAssistant = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState([
        { role: 'assistant', text: 'Hello! I am your Intelligence Assistant. How can I help you analyze your data today?' }
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef(null);
    const { columns, rows } = useDataStore();

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    useEffect(() => {
        const loadChat = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/chat/load`);
                if (response.data.history) setMessages(response.data.history);
            } catch (error) {
                console.error("Failed to load chat history");
            }
        };
        loadChat();
    }, []);

    const saveChat = async (history) => {
        try {
            await axios.post(`${API_BASE_URL}/chat/save`, { history });
        } catch (error) {
            console.error("Failed to save chat history");
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!query.trim() || isLoading) return;

        const userMsg = query.trim();
        const newMessages = [...messages, { role: 'user', text: userMsg }];
        setMessages(newMessages);
        setQuery('');
        setIsLoading(true);

        try {
            const response = await axios.post(`${API_BASE_URL}/chat`, { query: userMsg });
            const assistantMsg = { role: 'assistant', text: response.data.response };
            const finalMessages = [...newMessages, assistantMsg];
            setMessages(finalMessages);
            saveChat(finalMessages);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'assistant', text: "Sorry, I'm having trouble connecting to the intelligence engine." }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return (
        <button
            onClick={() => setIsOpen(true)}
            className="fixed bottom-8 right-8 p-4 bg-primary-600 text-white rounded-2xl shadow-2xl shadow-primary-500/40 hover:scale-110 transition-all z-50 flex items-center gap-2 group"
        >
            <Sparkles className="w-6 h-6 animate-pulse" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 whitespace-nowrap font-bold text-sm">AI Assistant</span>
        </button>
    );

    return (
        <div className="fixed bottom-8 right-8 z-[60] flex flex-col items-end">
            {isOpen && (
                <div className="w-[450px] h-[600px] glass-card rounded-3xl mb-4 flex flex-col shadow-2xl animate-in slide-in-from-bottom-5 duration-500 overflow-hidden">
                    <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Bot className="w-5 h-5 text-primary-400" />
                            <h3 className="font-bold text-sm">Intelligence Assistant</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-slate-700 rounded"><X className="w-4 h-4" /></button>
                    </div>

                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-slate-800 p-3 rounded-2xl rounded-tl-none flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                                </div>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSend} className="p-4 bg-slate-800/30 border-t border-slate-800 flex gap-2">
                        <input
                            autoFocus
                            className="flex-1 bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-primary-500 outline-none"
                            placeholder="Ask anything..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <button className="p-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-all">
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default AIAssistant;
