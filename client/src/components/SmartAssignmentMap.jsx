import React, { useState } from 'react';
import { MapPin, User, Info, Navigation, Shield } from 'lucide-react';

export default function SmartAssignmentMap() {
    // Mock Data for Visualization
    const agents = [
        { id: 1, name: 'A. Smith', x: 20, y: 30, color: 'blue', skill: 'High', load: 'Low' },
        { id: 2, name: 'J. Doe', x: 60, y: 50, color: 'purple', skill: 'Med', load: 'Med' },
        { id: 3, name: 'M. Jones', x: 40, y: 80, color: 'emerald', skill: 'Expert', load: 'High' },
    ];

    const cases = [
        { id: 101, x: 25, y: 35, value: 'High', prob: '85%' },
        { id: 102, x: 65, y: 55, value: 'Med', prob: '60%' },
        { id: 103, x: 45, y: 75, value: 'Critical', prob: '92%' },
    ];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-[400px] flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest flex items-center">
                    <Navigation className="w-4 h-4 mr-2 text-[#FF6600]" />
                    Smart Assignment & Routing
                </h3>
                <div className="flex space-x-4 text-xs">
                    <span className="flex items-center"><div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div> Field Agent</span>
                    <span className="flex items-center"><div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div> High Value Case</span>
                </div>
            </div>

            <div className="flex-1 relative bg-slate-100 overflow-hidden group">
                {/* Simulated Map Background */}
                <div className="absolute inset-0 opacity-10"
                    style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                </div>

                {/* Connection Lines (Routes) */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none sticky-lines">
                    <line x1="20%" y1="30%" x2="25%" y2="35%" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4" className="animate-pulse" />
                    <line x1="60%" y1="50%" x2="65%" y2="55%" stroke="#a855f7" strokeWidth="2" strokeDasharray="4" />
                    <line x1="40%" y1="80%" x2="45%" y2="75%" stroke="#10b981" strokeWidth="2" strokeDasharray="4" />
                </svg>

                {/* Agents */}
                {agents.map(agent => (
                    <div
                        key={agent.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125 hover:z-20"
                        style={{ left: `${agent.x}%`, top: `${agent.y}%` }}
                    >
                        <div className={`w-8 h-8 rounded-full bg-${agent.color}-500 text-white flex items-center justify-center shadow-lg border-2 border-white`}>
                            <User className="w-4 h-4" />
                        </div>
                        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-30 pointer-events-none">
                            <p className="font-bold">{agent.name}</p>
                            <p className="opacity-75">Skill: {agent.skill}</p>
                        </div>
                    </div>
                ))}

                {/* Cases */}
                {cases.map(c => (
                    <div
                        key={c.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:z-20"
                        style={{ left: `${c.x}%`, top: `${c.y}%` }}
                    >
                        <div className="w-4 h-4 bg-red-500 rounded-sm border-2 border-white shadow-md animate-bounce-slow"></div>

                        {/* Assignment Expainability Tooltip */}
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 w-48 bg-white p-3 rounded-lg shadow-xl border border-slate-200 opacity-0 hover:opacity-100 transition-opacity z-40">
                            <h4 className="text-xs font-bold text-slate-800 mb-1">Assignment Logic</h4>
                            <div className="space-y-1">
                                <ScoreRow label="Proximity Score" score="98/100" />
                                <ScoreRow label="Skill Match" score="95/100" />
                                <ScoreRow label="Success Prob" score={c.prob} highlight />
                            </div>
                            <div className="mt-2 pt-2 border-t border-slate-100">
                                <span className="text-[10px] text-slate-500 flex items-center">
                                    <Info className="w-3 h-3 mr-1" />
                                    AI selected best match
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ScoreRow({ label, score, highlight }) {
    return (
        <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500">{label}</span>
            <span className={`font-bold ${highlight ? 'text-emerald-600' : 'text-slate-700'}`}>{score}</span>
        </div>
    );
}
