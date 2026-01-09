import React, { useState } from 'react';
import { X, Sparkles, Lightbulb, ChevronRight, TrendingUp, AlertTriangle, Trash2 } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export default function AiTipsSidebar({ isOpen, onClose, works }) {
    const [tips, setTips] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const generateTips = async () => {
        setLoading(true);
        setError(null);

        if (!GEMINI_API_KEY) {
            setLoading(false);
            setError("API Key missing. Please restart terminal.");
            return;
        }

        try {
            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

            const dataSummary = works.map(w => ({
                status: w.status,
                priority: w.priority,
                amount: w.amount,
                currency: w.currency,
                daysOpen: Math.floor((new Date() - new Date(w.createdAt)) / (1000 * 60 * 60 * 24)),
            }));

            const prompt = `
                Analyze this debt collection data: ${JSON.stringify(dataSummary).substring(0, 3000)}.
                
                STRICT CONSTRAINT: Provide 3 tips. MAXIMUM 10 WORDS PER TIP.
                Output as JSON: { "tips": [ { "title": "Tip Title", "description": "Short description (max 10 words)" }, ... ] }
            `;

            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            setTips(JSON.parse(cleanJson).tips);
        } catch (error) {
            console.error("AI Error", error);
            setError(`API Error: ${error.message || error.toString()}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-[70] transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="h-full flex flex-col">
                    {/* Header */}
                    <div className="p-6 bg-gradient-to-br from-indigo-900 to-indigo-800 text-white">
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center space-x-2">
                                <Sparkles className="w-5 h-5 text-yellow-400" />
                                <h3 className="font-bold text-lg">AI Recovery Tips</h3>
                            </div>
                            <div className="flex items-center space-x-2">
                                {(tips || error) && (
                                    <button
                                        onClick={() => { setTips(null); setError(null); }}
                                        className="p-1 hover:bg-white/10 rounded-full transition-colors text-indigo-200 hover:text-red-300 mr-1"
                                        title="Clear Tips"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                )}
                                <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>
                        <p className="text-indigo-200 text-xs leading-relaxed">
                            Smart insights generated from your current case portfolio.
                        </p>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                        {!tips && !loading && (
                            <div className="text-center py-10">
                                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Lightbulb className="w-8 h-8 text-indigo-500" />
                                </div>
                                <h4 className="font-bold text-slate-700 mb-2">Ready for Insights?</h4>
                                <p className="text-slate-500 text-sm mb-6">Let Gemini AI analyze your cases and suggest improvements.</p>
                                <button
                                    onClick={generateTips}
                                    className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all transform active:scale-95"
                                >
                                    Generate Tips
                                </button>
                            </div>
                        )}

                        {loading && (
                            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                                <p className="text-slate-500 text-sm animate-pulse">Analyzing portfolio data...</p>
                            </div>
                        )}

                        {error && (
                            <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 mb-4 animate-in shake">
                                <div className="flex items-center space-x-2 font-bold mb-1">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span>Error</span>
                                </div>
                                <p className="text-xs">{error}</p>
                            </div>
                        )}

                        {tips && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {tips.map((tip, idx) => (
                                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-start space-x-3">
                                            <div className="p-2 bg-indigo-50 rounded-lg shrink-0">
                                                <Lightbulb className="w-4 h-4 text-indigo-600" />
                                            </div>
                                            <div>
                                                <h5 className="font-bold text-slate-800 text-sm mb-1">{tip.title}</h5>
                                                <p className="text-slate-500 text-xs leading-relaxed">{tip.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    onClick={generateTips}
                                    className="w-full mt-4 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors text-sm"
                                >
                                    Refresh Insights
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
