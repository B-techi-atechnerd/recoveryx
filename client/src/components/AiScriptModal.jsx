import React, { useState } from 'react';
import { X, MessageSquare, Copy, Check, Sparkles, AlertTriangle } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export default function AiScriptModal({ isOpen, onClose, work }) {
    const [script, setScript] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    if (!isOpen || !work) return null;

    const generateScript = async () => {
        setLoading(true);
        setError(null);
        try {
            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

            const prompt = `
                Act as a professional, empathetic but firm debt collection agent for FedEx.
                Generate a negotiation script for a field visit.
                
                DETAILS:
                - Client Name: ${work.title}
                - Amount Due: ${work.currency} ${work.amount}
                - Priority: ${work.priority}
                - Days Overdue: ${Math.floor((new Date() - new Date(work.createdAt)) / (1000 * 60 * 60 * 24))} days
                
                STRICT FORMAT INSTRUCTIONS:
                1. OPENING: 1 sentence (Professional greeting).
                2. THE ASK: 1 sentence (Stating the amount and urgency).
                3. NEGOTIATION: 2 bullet points (Options to offer).
                4. CLOSING: 1 sentence (Call to action).
                
                Keep it very concise.
            `;

            const result = await model.generateContent(prompt);
            const responseText = result.response.text();

            // Basic Markdown cleanup if needed
            setScript(responseText.replace(/\*\*/g, '').trim());

        } catch (err) {
            console.error("AI Error:", err);
            setError("Could not generate script. Please check connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (!script) return;
        navigator.clipboard.writeText(script);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[80] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="bg-[#1E1B2E] p-6 text-white flex justify-between items-start">
                    <div>
                        <h3 className="text-lg font-bold flex items-center">
                            <Sparkles className="w-5 h-5 text-yellow-400 mr-2" />
                            AI Negotiation Assistant
                        </h3>
                        <p className="text-indigo-200 text-xs mt-1">
                            Smart script generation for {work.title}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 bg-slate-50 min-h-[300px] flex flex-col">
                    {!script && !loading && !error && (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                                <MessageSquare className="w-8 h-8 text-indigo-600" />
                            </div>
                            <h4 className="font-bold text-slate-800 mb-2">Need a script?</h4>
                            <p className="text-slate-500 text-sm mb-6">
                                Generate a tailored negotiation script based on this case's priority and history.
                            </p>
                            <button
                                onClick={generateScript}
                                className="px-6 py-3 bg-[#FF6600] hover:bg-[#e65c00] text-white font-bold rounded-xl shadow-lg shadow-orange-200 transition-all transform active:scale-95 flex items-center"
                            >
                                <Sparkles className="w-4 h-4 mr-2" /> Generate Script
                            </button>
                        </div>
                    )}

                    {loading && (
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#FF6600]"></div>
                            <p className="text-slate-500 text-sm mt-4 animate-pulse">Drafting negotiation strategy...</p>
                        </div>
                    )}

                    {error && (
                        <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-start">
                            <AlertTriangle className="w-5 h-5 mr-2 shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    {script && (
                        <div className="flex-1 flex flex-col">
                            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-slate-700 text-sm leading-relaxed whitespace-pre-wrap flex-1 overflow-y-auto max-h-[400px]">
                                {script}
                            </div>
                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={handleCopy}
                                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center"
                                >
                                    {copied ? (
                                        <><Check className="w-4 h-4 mr-2" /> Copied!</>
                                    ) : (
                                        <><Copy className="w-4 h-4 mr-2" /> Copy Script</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
