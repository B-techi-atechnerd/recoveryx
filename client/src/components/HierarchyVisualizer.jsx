import React from 'react';
import { Users, UserCheck, ShieldCheck, ArrowRight, ArrowDown } from 'lucide-react';

export default function HierarchyVisualizer() {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 flex items-center">
                        <Users className="w-5 h-5 mr-2 text-[#FF6600]" />
                        Organizational Hierarchy & Access Control
                    </h3>
                    <p className="text-sm text-slate-500">Live Role Interaction Map</p>
                </div>
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold border border-emerald-200">
                    System Active
                </span>
            </div>

            <div className="p-8 flex flex-col items-center">

                {/* Level 1: Admin */}
                <div className="flex flex-col items-center relative z-10">
                    <div className="w-48 p-4 bg-slate-800 text-white rounded-xl shadow-lg border-2 border-slate-600 flex items-center justify-center relative group hover:scale-105 transition-transform cursor-default">
                        <ShieldCheck className="w-5 h-5 mr-3 text-orange-500" />
                        <div className="text-center">
                            <p className="font-bold text-sm">FedEx Admin</p>
                            <p className="text-[10px] text-slate-400">Global Oversight</p>
                        </div>
                        {/* Tooltip */}
                        <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-xs rounded-lg py-2 px-3 -top-12 w-40 text-center pointer-events-none">
                            Full Access: ML Models, Global Routing, Audit Logs
                        </div>
                    </div>
                    <ArrowDown className="w-6 h-6 text-slate-300 my-2" />
                </div>

                {/* Level 2: Managers */}
                <div className="flex gap-12 relative z-10">
                    {/* Manager Node (Active) */}
                    <div className="flex flex-col items-center">
                        <div className="w-40 p-3 bg-white text-slate-800 rounded-xl shadow-md border-2 border-indigo-500 flex items-center justify-center relative group hover:scale-105 transition-transform cursor-default">
                            <UserCheck className="w-4 h-4 mr-2 text-indigo-500" />
                            <div className="text-center">
                                <p className="font-bold text-xs">DCA Manager</p>
                                <p className="text-[9px] text-slate-500">Regional Ops</p>
                            </div>
                            <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-900 text-white text-xs rounded-lg py-2 px-3 -top-10 w-36 text-center pointer-events-none z-50">
                                Verify Proofs, Monitor Teams, Handle Escalations
                            </div>
                        </div>
                        <div className="h-6 border-l-2 border-dashed border-indigo-200 my-1"></div>
                        <div className="flex gap-4">
                            {/* Worker Nodes */}
                            <div className="w-24 p-2 bg-slate-50 rounded-lg border border-slate-200 text-center hover:bg-indigo-50 hover:border-indigo-200 transition-colors">
                                <p className="text-[10px] font-bold text-slate-700">Zone A Team</p>
                                <p className="text-[8px] text-slate-400">5 Active Agents</p>
                            </div>
                            <div className="w-24 p-2 bg-slate-50 rounded-lg border border-slate-200 text-center hover:bg-indigo-50 hover:border-indigo-200 transition-colors">
                                <p className="text-[10px] font-bold text-slate-700">Zone B Team</p>
                                <p className="text-[8px] text-slate-400">3 Active Agents</p>
                            </div>
                        </div>
                    </div>

                    {/* Other Manager (Ghosted) */}
                    <div className="flex flex-col items-center opacity-50">
                        <div className="w-40 p-3 bg-white text-slate-800 rounded-xl shadow-sm border border-slate-200 flex items-center justify-center">
                            <UserCheck className="w-4 h-4 mr-2 text-slate-400" />
                            <div className="text-center">
                                <p className="font-bold text-xs">DCA Manager</p>
                                <p className="text-[9px] text-slate-400">Regional Ops</p>
                            </div>
                        </div>
                        <div className="h-6 border-l-2 border-dashed border-slate-200 my-1"></div>
                        <div className="w-24 p-2 bg-slate-50 rounded-lg border border-slate-200 text-center">
                            <p className="text-[10px] font-bold text-slate-500">Field Team</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
