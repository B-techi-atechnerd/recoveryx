import React, { useState } from 'react';
import {
    Cpu, Activity, TrendingUp, Shuffle, ChevronDown,
    Binary, Sigma, RefreshCw, BarChart2
} from 'lucide-react';

const MODELS = [
    { id: 'xgboost', name: 'XGBoost (Ensemble)', type: 'Gradient Boosting', acc: '94.2%', color: 'from-orange-500 to-red-500', eq: 'f(x) = \\sum_{k=1}^K f_k(x)' },
    { id: 'rf', name: 'Random Forest', type: 'Bagging', acc: '91.8%', color: 'from-emerald-500 to-teal-500', eq: 'P(c|x) = \\frac{1}{T} \\sum_{t=1}^T P_t(c|x)' },
    { id: 'lr', name: 'Logistic Regression', type: 'Linear', acc: '88.5%', color: 'from-blue-500 to-indigo-500', eq: 'P(Y=1|X) = \\frac{1}{1 + e^{-(\\beta_0 + \\beta X)}}' },
    { id: 'nn', name: 'Deep Neural Network', type: 'Deep Learning', acc: '96.1%', color: 'from-purple-500 to-violet-500', eq: 'a^{(l)} = \\sigma(W^{(l)}a^{(l-1)} + b^{(l)})' },
];

export default function ModelControlPanel() {
    const [activeModel, setActiveModel] = useState(MODELS[0]);
    const [isSimulating, setIsSimulating] = useState(false);

    const handleModelChange = (modelId) => {
        setIsSimulating(true);
        const model = MODELS.find(m => m.id === modelId);
        setActiveModel(model);
        // Simulate "re-calculation" delay
        setTimeout(() => setIsSimulating(false), 800);
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 flex items-center">
                        <Cpu className="w-5 h-5 mr-2 text-[#FF6600]" />
                        ML Model Control & Transparency
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">Real-time inference engine configuration</p>
                </div>

                <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Model:</span>
                    <div className="relative">
                        <select
                            value={activeModel.id}
                            onChange={(e) => handleModelChange(e.target.value)}
                            className="appearance-none bg-white border border-slate-200 hover:border-[#FF6600] text-slate-700 font-bold py-2 pl-4 pr-10 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 transition-all cursor-pointer text-sm"
                        >
                            {MODELS.map(m => (
                                <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">

                {/* 1. Probability & Accuracy */}
                <div className={`p-6 relative overflow-hidden transition-opacity duration-300 ${isSimulating ? 'opacity-50' : 'opacity-100'}`}>
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                            <Activity className="w-4 h-4 mr-2" /> Model Performance
                        </h4>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white bg-gradient-to-r ${activeModel.color}`}>
                            {activeModel.type}
                        </span>
                    </div>

                    <div className="flex items-baseline space-x-2">
                        <span className="text-4xl font-black text-slate-800">{activeModel.acc}</span>
                        <span className="text-sm font-medium text-emerald-600 flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1" /> VALIDATED
                        </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Accuracy on Validation Set (k-fold)</p>

                    {/* Feature Vector Visual */}
                    <div className="mt-6 pt-4 border-t border-slate-100">
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Feature Importance (Top 3)</h4>
                        <div className="space-y-2">
                            <FeatureBar label="Days Overdue" width="92%" />
                            <FeatureBar label="Last Payment Amount" width="76%" />
                            <FeatureBar label="Region Risk Score" width="64%" />
                        </div>
                    </div>
                </div>

                {/* 2. Math & Equations */}
                <div className="p-6 bg-slate-50/30">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
                        <Binary className="w-4 h-4 mr-2" /> Mathematical Basis
                    </h4>

                    <div className="bg-slate-900 rounded-lg p-4 font-mono text-xs text-emerald-400 mb-4 shadow-inner">
                        <p className="opacity-50 text-[10px] mb-1">// Inference Equation</p>
                        {activeModel.eq}
                    </div>

                    <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs">
                            <span className="font-mono text-slate-500">P(Y=1|X)</span>
                            <span className="font-bold text-slate-700">Recovery Probability</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="font-mono text-slate-500">Min Σ(Cost + Risk)</span>
                            <span className="font-bold text-slate-700">Optimization Objective</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                            <span className="font-mono text-slate-500">w(t+1) = w(t) - η∇L</span>
                            <span className="font-bold text-slate-700">Learning Update</span>
                        </div>
                    </div>
                </div>

                {/* 3. Learning Loop */}
                <div className="p-6">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
                        <RefreshCw className="w-4 h-4 mr-2" /> Active Learning Loop
                    </h4>

                    <div className="relative h-32 flex items-center justify-center">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-24 h-24 border-4 border-slate-100 rounded-full"></div>
                            <div className="w-16 h-16 border-4 border-slate-200 rounded-full absolute"></div>
                        </div>
                        <div className="absolute animate-spin-slow">
                            <div className="w-26 h-26 rounded-full border-t-4 border-[#FF6600] opacity-80"></div>
                        </div>
                        <div className="text-center z-10">
                            <p className="text-2xl font-black text-slate-800">Live</p>
                            <p className="text-[10px] uppercase font-bold text-slate-400">Feedback</p>
                        </div>
                    </div>

                    <div className="text-center mt-2">
                        <p className="text-xs text-slate-500">
                            Model updates weights <strong>daily</strong> based on field verification outcomes.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}

function FeatureBar({ label, width }) {
    return (
        <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium w-1/3 truncate">{label}</span>
            <div className="flex-1 mx-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-slate-400 rounded-full" style={{ width }}></div>
            </div>
            <span className="text-slate-400 font-mono text-[10px]">{width}</span>
        </div>
    );
}
