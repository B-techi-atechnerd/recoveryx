import React from 'react';
import { FileText, Shield, Clock, Hash, Smartphone, User, Globe } from 'lucide-react';

const MOCK_AUDIT_LOGS = [
    { id: 1, action: 'GPS_VERIFICATION_SUCCESS', actor: 'System (Auto)', role: 'AI_AGENT', details: 'Verified proof coordinates for Case #1024 (Within 5m tolerance)', time: '2 mins ago', icon: <Globe className="w-4 h-4 text-emerald-500" /> },
    { id: 2, action: 'CASE_ASSIGNMENT', actor: 'Admin User', role: 'ADMIN', details: 'Manually reassigned Case #8821 to Agent Sarah Connor', time: '15 mins ago', icon: <User className="w-4 h-4 text-blue-500" /> },
    { id: 3, action: 'MODEL_SWITCH', actor: 'Admin User', role: 'ADMIN', details: 'Switched Inference Engine from Logistic Regression to XGBoost', time: '1 hour ago', icon: <Shield className="w-4 h-4 text-purple-500" /> },
    { id: 4, action: 'PROOF_UPLOAD_ATTEMPT', actor: 'John Wick', role: 'DCA_AGENT', details: 'Uploaded image.jpg (Geo-tagging Pending)', time: '2 hours ago', icon: <Smartphone className="w-4 h-4 text-orange-500" /> },
    { id: 5, action: 'SLA_WARNING', actor: 'Gemini AI', role: 'AI_MODEL', details: 'Flagged Case #9921 as High Risk (24h overdue)', time: '3 hours ago', icon: <Hash className="w-4 h-4 text-red-500" /> },
];

export default function AuditLogPanel() {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 flex items-center">
                        <FileText className="w-5 h-5 mr-2 text-[#FF6600]" />
                        Immutable Audit Ledger
                    </h3>
                    <p className="text-sm text-slate-500">Cryptographically verifiable timeline</p>
                </div>
                <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline">
                    Download Report
                </button>
            </div>

            <div className="overflow-y-auto max-h-[400px]">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                            <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actor & Role</th>
                            <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Details</th>
                            <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {MOCK_AUDIT_LOGS.map((log) => (
                            <tr key={log.id} className="hover:bg-slate-50 transition-colors group text-xs">
                                <td className="px-6 py-4 font-bold text-slate-700 flex items-center">
                                    <div className="p-1.5 rounded-lg bg-slate-100 mr-2 group-hover:bg-white group-hover:shadow-sm transition-all border border-transparent group-hover:border-slate-200">
                                        {log.icon}
                                    </div>
                                    {log.action}
                                </td>
                                <td className="px-6 py-4">
                                    <p className="font-bold text-slate-800">{log.actor}</p>
                                    <p className="text-[10px] text-slate-500 font-mono bg-slate-100 inline-block px-1 rounded mt-0.5">{log.role}</p>
                                </td>
                                <td className="px-6 py-4 text-slate-600 font-medium">
                                    {log.details}
                                </td>
                                <td className="px-6 py-4 text-right text-slate-400 font-mono">
                                    {log.time}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
