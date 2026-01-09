import React, { useState } from 'react';
import {
    CheckCircle, Circle, ArrowRight, Database, Brain,
    Zap, Users, Play, Upload, ShieldCheck, AlertTriangle,
    FileText, Gavel
} from 'lucide-react';

const STAGES = [
    { id: 1, title: 'Ingestion', icon: <Database className="w-4 h-4" />, desc: 'Automated intake & feature extraction', details: 'API/Secure Upload ingestion followed immediately by unstructured data parsing.' },
    { id: 2, title: 'ML Scoring', icon: <Brain className="w-4 h-4" />, desc: 'Recovery probability prediction', details: 'Historical behavior analysis to assign 0-100% recovery score.' },
    { id: 3, title: 'Prioritize', icon: <Zap className="w-4 h-4" />, desc: 'Value vs. Risk ranking', details: 'Auto-fast-track for high potential claims.' },
    { id: 4, title: 'Assign', icon: <Users className="w-4 h-4" />, desc: 'Smart agent matching', details: 'Route based on proximity, skill set, and past performance.' },
    { id: 5, title: 'Execution', icon: <Play className="w-4 h-4" />, desc: 'Field agent dispatch', details: 'AI-optimized routing and real-time negotiation scripts.' },
    { id: 6, title: 'Proof', icon: <Upload className="w-4 h-4" />, desc: 'Digital evidence collection', details: 'Mandatory geo-tagged photos and timestamped uploads.' },
    { id: 7, title: 'Verify', icon: <ShieldCheck className="w-4 h-4" />, desc: 'Location consistency check', details: 'Auto-flag inconsistencies via central dashboard validation.' },
    { id: 8, title: 'Escalate', icon: <Gavel className="w-4 h-4" />, desc: 'Legal trigger on breach', details: 'Automated milestone alerts and legal updates.' },
    { id: 9, title: 'Audit', icon: <FileText className="w-4 h-4" />, desc: 'Immutable traceability', details: 'Cryptographically sealed logs for full action history.' },
];

export default function CaseLifecycleTracker({ currentStage = 5, onStageClick }) {
    const [expandedStage, setExpandedStage] = useState(null);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-6 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-[#FF6600]" />
                AI-Driven Case Lifecycle
            </h3>

            <div className="relative">
                {/* Connector Line */}
                <div className="absolute top-4 left-0 w-full h-0.5 bg-slate-100 -z-10"></div>

                <div className="flex justify-between overflow-x-auto pb-4 gap-4 no-scrollbar">
                    {STAGES.map((stage, idx) => {
                        const isCompleted = idx + 1 < currentStage;
                        const isActive = idx + 1 === currentStage;
                        const isFuture = idx + 1 > currentStage;

                        return (
                            <div
                                key={stage.id}
                                className={`flex flex-col items-center flex-shrink-0 w-24 cursor-pointer group transition-all ${isActive ? 'scale-110' : 'opacity-70 hover:opacity-100'}`}
                                onClick={() => setExpandedStage(expandedStage === stage.id ? null : stage.id)}
                            >
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 z-10 transition-colors bg-white ${isCompleted ? 'border-emerald-500 text-emerald-500' :
                                    isActive ? 'border-[#FF6600] text-[#FF6600] shadow-lg shadow-orange-200' :
                                        'border-slate-200 text-slate-300'
                                    }`}>
                                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : stage.icon}
                                </div>
                                <span className={`text-[10px] font-bold mt-2 uppercase tracking-wide text-center ${isActive ? 'text-[#FF6600]' : 'text-slate-500'}`}>
                                    {stage.title}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {expandedStage && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-top-2">
                        <div className="flex items-start">
                            <div className="w-8 h-8 rounded-lg bg-[#FF6600]/10 flex items-center justify-center text-[#FF6600] mr-3 mt-1">
                                {STAGES.find(s => s.id === expandedStage)?.icon}
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-800 mb-1">
                                    Stage {expandedStage}: {STAGES.find(s => s.id === expandedStage)?.title}
                                </h4>
                                <p className="text-xs font-semibold text-slate-600 mb-2">
                                    {STAGES.find(s => s.id === expandedStage)?.desc}
                                </p>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                    {STAGES.find(s => s.id === expandedStage)?.details}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
