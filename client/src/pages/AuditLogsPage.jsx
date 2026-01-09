import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ArrowLeft, Search, Download, FileText, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_URL } from '../constants';

export default function AuditLogsPage() {
    const { token } = useAuth();
    const [logs, setLogs] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/audit-logs`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setLogs(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (logs.length === 0) return;

        const headers = ["Timestamp", "Action", "User Role", "User ID", "Details", "Ref ID"];
        const csvContent = [
            headers.join(","),
            ...logs.map(log => [
                new Date(log.timestamp).toISOString(),
                `"${log.action}"`,
                log.userRole,
                log.userId,
                `"${log.details.replace(/"/g, '""')}"`, // Escape quotes
                log.workId || log.caseId || ''
            ].join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `audit_logs_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filteredLogs = logs.filter(log =>
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.userRole && log.userRole.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-slate-50 p-6 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div className="flex items-center space-x-4">
                        <Link to="/admin/dashboard" className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 hover:border-slate-300 transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                                <ShieldCheck className="w-8 h-8 mr-3 text-[#4D148C]" />
                                System Governance Logs
                            </h1>
                            <p className="text-sm text-slate-500">Immutable audit trail of all platform actions.</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-3">
                        <div className="relative">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search logs..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#4D148C]/20 w-64 shadow-sm"
                            />
                        </div>
                        <button
                            onClick={handleExport}
                            className="flex items-center px-4 py-2 bg-[#4D148C] text-white text-sm font-bold rounded-lg hover:bg-[#3b0f6b] transition-colors shadow-lg shadow-purple-900/10 active:scale-95"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export CSV
                        </button>
                    </div>
                </div>

                {/* Table Container */}
                <div className="bg-white rounded-xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-100">
                                <tr>
                                    <th className="p-5">Timestamp</th>
                                    <th className="p-5">Action</th>
                                    <th className="p-5">Actor Role</th>
                                    <th className="p-5">Details</th>
                                    <th className="p-5">Ref ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {loading ? (
                                    <tr>
                                        <td colSpan="5" className="p-12 text-center text-slate-400">Loading audit data...</td>
                                    </tr>
                                ) : filteredLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="p-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-slate-400">
                                                <Filter className="w-10 h-10 mb-3 opacity-20" />
                                                <p>No logs found matching your criteria.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLogs.map(log => (
                                        <tr key={log.id} className="hover:bg-slate-50/80 transition-colors group text-sm">
                                            <td className="p-5 text-slate-500 font-mono text-xs whitespace-nowrap">
                                                {new Date(log.timestamp).toLocaleString(undefined, {
                                                    year: 'numeric', month: 'short', day: 'numeric',
                                                    hour: '2-digit', minute: '2-digit', second: '2-digit'
                                                })}
                                            </td>
                                            <td className="p-5">
                                                <span className="font-bold text-slate-700 block group-hover:text-[#4D148C] transition-colors">
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${log.userRole === 'ADMIN'
                                                        ? 'bg-purple-100 text-purple-700 border border-purple-200'
                                                        : 'bg-orange-100 text-orange-700 border border-orange-200'
                                                    }`}>
                                                    {log.userRole}
                                                </span>
                                            </td>
                                            <td className="p-5 text-slate-600 max-w-md truncate" title={log.details}>
                                                {log.details}
                                            </td>
                                            <td className="p-5">
                                                <span className="font-mono text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">
                                                    {log.workId || log.caseId || 'N/A'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/* Footer / Pagination Placeholder */}
                    <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center text-xs text-slate-400">
                        <span>Showing {filteredLogs.length} entries</span>
                        <span>Immutable Ledger v1.0</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
