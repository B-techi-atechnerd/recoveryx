import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
    Plus, Search, Filter, Clock, CheckCircle, AlertTriangle,
    FileText, User, ShieldCheck, Trash2, LayoutDashboard,
    Users, FileStack, Sparkles, MoreVertical, Paperclip,
    Pencil, Eye, X, Image, File, TrendingUp, Lightbulb, Briefcase, ChevronRight
} from 'lucide-react';
// 1️⃣ Import useLocation here
import { Link, useLocation } from 'react-router-dom';
import { API_URL, API_BASE_URL } from '../constants';
import CreateWorkModal from '../components/CreateWorkModal';
import CreateManagerModal from '../components/CreateManagerModal';
import AnalyticsSection from '../components/AnalyticsSection';
import AiTipsSidebar from '../components/AiTipsSidebar';
import ModelManagement from '../components/ModelManagement';

// Master Upgrade Components
// Master Upgrade Components
import CaseLifecycleTracker from '../components/CaseLifecycleTracker';
import ModelControlPanel from '../components/ModelControlPanel';
import SmartAssignmentMap from '../components/SmartAssignmentMap';
import HierarchyVisualizer from '../components/HierarchyVisualizer';
import AuditLogPanel from '../components/AuditLogPanel';
import RecoveryAnalysisModal from '../components/RecoveryAnalysisModal';

import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export default function AdminDashboard() {
    const { user, logout, token } = useAuth();
    const socket = useSocket();

    // 2️⃣ Get current location to highlight active tab
    const location = useLocation();

    // Core Data State
    const [works, setWorks] = useState([]);
    const [managers, setManagers] = useState([]);
    const [loading, setLoading] = useState(true);

    // UI State
    const [editingWork, setEditingWork] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false); // For Edit Mode
    const [viewingProofsWork, setViewingProofsWork] = useState(null); // For Proofs Modal
    const [filter, setFilter] = useState('All');
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Manager Details & Reset Password State
    const [viewingManager, setViewingManager] = useState(null);
    const [passwordReset, setPasswordReset] = useState({ newPassword: '', success: false });

    // ML Modal State
    const [showRecoveryModal, setShowRecoveryModal] = useState(false);
    const [mlDefaultValues, setMlDefaultValues] = useState({});

    const handleResetManagerPassword = async (managerId) => {
        if (!passwordReset.newPassword) return;
        try {
            const res = await fetch(`${API_URL}/auth/users/${managerId}/reset-password`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ password: passwordReset.newPassword })
            });
            if (res.ok) {
                setPasswordReset({ ...passwordReset, success: true });
                setTimeout(() => setPasswordReset({ newPassword: '', success: false }), 3000);
            }
        } catch (err) {
            console.error(err);
            alert('Failed to reset password');
        }
    };

    // AI State
    // AI State
    const [aiInsight, setAiInsight] = useState(null);
    const [isAiLoading, setIsAiLoading] = useState(false);

    // --- PRESERVED LOGIC ---
    useEffect(() => {
        if (user) fetchWorks();
    }, [user]);

    useEffect(() => {
        if (socket) {
            socket.on('new_work', (work) => setWorks(prev => [work, ...prev]));
            socket.on('work_updated', (updatedWork) => setWorks(prev => prev.map(w => w.id === updatedWork.id ? updatedWork : w)));
            socket.on('work_deleted', (deletedId) => setWorks(prev => prev.filter(w => w.id !== deletedId)));
            return () => {
                socket.off('new_work');
                socket.off('work_updated');
                socket.off('work_deleted');
            };
        }
    }, [socket]);

    const fetchWorks = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/works?role=ADMIN&userId=${user.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (Array.isArray(data)) setWorks(data);
            else setWorks([]);
        } catch (err) {
            console.error(err);
            setWorks([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchManagers = async () => {
        try {
            const res = await fetch(`${API_URL}/auth/managers`);
            const data = await res.json();
            setManagers(data);
        } catch (err) {
            console.error("Failed to fetch managers", err);
        }
    };

    useEffect(() => {
        if (location.pathname === '/admin/managers') {
            fetchManagers();
        }
    }, [location.pathname]);

    const toggleManagerBlock = async (managerId, isBlocked) => {
        try {
            await fetch(`${API_URL}/auth/users/${managerId}/block`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ isBlocked })
            });
            setManagers(prev => prev.map(m => m.id === managerId ? { ...m, isBlocked } : m));
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteManager = async (managerId) => {
        if (!confirm("Are you sure you want to delete this Manager? This is irreversible.")) return;
        try {
            const res = await fetch(`${API_URL}/auth/users/${managerId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to delete manager');
            setManagers(prev => prev.filter(m => m.id !== managerId));
        } catch (err) {
            console.error(err);
            alert('Error deleting manager');
        }
    };

    const handleDeleteTask = async () => {
        if (!taskToDelete || !user) return;
        try {
            const res = await fetch(`${API_URL}/works/${taskToDelete}?userId=${user.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Delete failed');
            setIsDeleteModalOpen(false);
            setTaskToDelete(null);
        } catch (err) {
            console.error(err);
            alert('Error deleting task');
        }
    };

    const openMlAnalysis = (work = null) => {
        if (work) {
            setMlDefaultValues({
                outstanding_amt: work.amount || 0,
                overdue_days: work.dueDate ? Math.max(0, Math.floor((Date.now() - new Date(work.dueDate).getTime()) / (1000 * 60 * 60 * 24)) + 30) : 30,
                case_status: work.status === 'Completed' ? 'Completed' : 'Active',
            });
        } else {
            setMlDefaultValues({});
        }
        setShowRecoveryModal(true);
    };

    const generateAIInsights = async () => {
        if (works.length === 0) return;
        setIsAiLoading(true);
        try {
            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

            const dataSummary = works.map(w => ({
                status: w.status,
                priority: w.priority,
                daysOpen: Math.floor((new Date() - new Date(w.createdAt)) / (1000 * 60 * 60 * 24)),
                agent: w.assignedTo?.name || "Unassigned",
                amount: w.amount
            }));

            const prompt = `
                Act as a Debt Collection Ops Manager. Analyze this dataset: ${JSON.stringify(dataSummary).substring(0, 4000)}.
                
                CRITICAL INSTRUCTIONS:
                1. SUMMARY: Max 15 words. Direct and punchy.
                2. ALL LIST ITEMS: Max 7 words each. No explanations, just the point.
                
                Return a JSON object (NOT MARKDOWN, JUST RAW JSON) with this exact structure:
                {
                    "summary": "Brief summary...",
                    "risks": ["Risk 1", "Risk 2"],
                    "opportunities": ["Opp 1", "Opp 2"],
                    "actionItems": ["Action 1", "Action 2"]
                }
            `;

            const result = await model.generateContent(prompt);
            const responseText = result.response.text();

            // Clean up code blocks if present
            const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            setAiInsight(JSON.parse(cleanJson));

        } catch (error) {
            console.error("AI Error:", error);
            setAiInsight({
                summary: `Error: ${error.message || error.toString()}`,
                risks: ["API Call Failed", "Check Console for details"],
                opportunities: ["Verify Network", "Verify API Key"],
                actionItems: ["Retry Analysis"]
            });
        } finally {
            setIsAiLoading(false);
        }
    };

    // DEBUG: Check if API Key is loaded
    useEffect(() => {
        if (!GEMINI_API_KEY) {
            console.error("CRITICAL: Gemini API Key is missing. Please restart the dev server.");
        }
    }, []);

    const stats = useMemo(() => {
        return {
            total: works.length,
            active: works.filter(w => w.status === 'In Progress' || w.status === 'Pending').length,
            critical: works.filter(w => w.priority === 'Critical').length,
            completed: works.filter(w => w.status === 'Completed').length
        };
    }, [works]);

    const filteredWorks = filter === 'All' ? works : works.filter(w => w.status === filter);

    const getStatusStyle = (status) => {
        const styles = {
            'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
            'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
            'Submitted': 'bg-purple-100 text-purple-700 border-purple-200',
            'Completed': 'bg-emerald-100 text-emerald-700 border-emerald-200',
            'Escalated': 'bg-red-100 text-red-700 border-red-200'
        };
        return styles[status] || 'bg-slate-100 text-slate-700 border-slate-200';
    };

    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">

            {/* --- 3️⃣ UPDATED SIDEBAR --- */}
            <aside className={`bg-[#1E1B2E] text-white transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} flex flex-col shadow-2xl z-20`}>
                <div className="h-16 flex items-center justify-center border-b border-white/10">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-tr from-[#FF6600] to-orange-400 rounded-lg flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-white" />
                        </div>
                        {sidebarOpen && <span className="font-bold text-xl tracking-wide">Recover<span className="text-[#FF6600]">X</span></span>}
                    </div>
                </div>

                <nav className="flex-1 py-6 space-y-2 px-3">
                    {/* Dashboard Link */}
                    <Link to="/admin">
                        <NavItem
                            icon={<LayoutDashboard />}
                            label="Dashboard"
                            active={location.pathname === '/admin' || location.pathname === '/'}
                            sidebarOpen={sidebarOpen}
                        />
                    </Link>

                    {/* Case Registry Link */}
                    <Link to="/admin/cases">
                        <NavItem
                            icon={<FileStack />}
                            label="Case Registry"
                            active={location.pathname === '/admin/cases'}
                            sidebarOpen={sidebarOpen}
                        />
                    </Link>

                    {/* Agents Link */}
                    <Link to="/admin/agents">
                        <NavItem
                            icon={<Users />}
                            label="Agents (DCA)"
                            active={location.pathname === '/admin/agents'}
                            sidebarOpen={sidebarOpen}
                        />
                    </Link>

                    {/* Managers Link */}
                    <Link to="/admin/managers">
                        <NavItem
                            icon={<Briefcase />}
                            label="Managers"
                            active={location.pathname === '/admin/managers'}
                            sidebarOpen={sidebarOpen}
                        />
                    </Link>

                    {/* Governance Logs Link */}
                    <Link to="/admin/logs">
                        <NavItem
                            icon={<ShieldCheck />}
                            label="Governance Logs"
                            active={location.pathname === '/admin/logs'}
                            sidebarOpen={sidebarOpen}
                        />
                    </Link>
                </nav>

                <div className="p-4 border-t border-white/10">
                    <div className={`flex items-center ${!sidebarOpen && 'justify-center'}`}>
                        <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold border border-orange-500/50">
                            {user?.name?.charAt(0) || 'A'}
                        </div>
                        {sidebarOpen && (
                            <div className="ml-3">
                                <p className="text-sm font-medium">{user?.name}</p>
                                <button onClick={logout} className="text-xs text-slate-400 hover:text-white">Sign Out</button>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                {/* Header */}
                <header className="h-16 bg-white border-b border-slate-200 flex justify-between items-center px-8 shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800">Operational Overview</h2>
                    <div className="flex items-center space-x-4">
                        <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors relative">
                            <Clock className="w-5 h-5" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                        </button>
                        {location.pathname === '/admin/managers' ? (
                            <button
                                onClick={() => setIsManagerModalOpen(true)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center shadow-md shadow-indigo-200 transition-transform active:scale-95"
                            >
                                <Plus className="w-4 h-4 mr-2" /> Add Manager
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={() => { setEditingWork(null); setIsModalOpen(true); }}
                                    className="bg-[#FF6600] hover:bg-[#e65c00] text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center shadow-md shadow-orange-200 transition-transform active:scale-95"
                                >
                                    <Plus className="w-4 h-4 mr-2" /> Assign Work
                                </button>
                                <button
                                    onClick={() => openMlAnalysis(null)}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center shadow-md shadow-emerald-200 transition-transform active:scale-95 ml-3"
                                >
                                    <TrendingUp className="w-4 h-4 mr-2" /> AI Recovery
                                </button>
                            </>
                        )}
                    </div>
                </header>

                {/* Dashboard Main View */}
                <main className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard title="Total Cases" value={stats.total} icon={<FileText className="text-blue-500" />} trend="+12% this week" />
                        <StatCard title="Active Assignments" value={stats.active} icon={<Clock className="text-amber-500" />} trend="High Load" />
                        <StatCard title="Critical SLA Risks" value={stats.critical} icon={<AlertTriangle className="text-red-500" />} trend="Requires Action" alert />
                        <StatCard title="Recovered/Closed" value={stats.completed} icon={<CheckCircle className="text-emerald-500" />} trend="+5% vs last mo" />
                    </div>

                    {/* --- MASTER PROMPT UPGRADE: NEW COMPONENTS --- */}

                    {/* 1. Global Lifecycle Tracker */}
                    <div className="mb-8">
                        <CaseLifecycleTracker currentStage={5} />
                    </div>

                    {/* 2. ML Control & Math Transparency */}
                    <ModelControlPanel />

                    {/* 3. Smart Assignment & AI Insights Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Left: Map & Routing */}
                        <SmartAssignmentMap />

                        {/* Right: Existing Gemini AI Insight Card (moved here) */}
                        <div className="bg-gradient-to-br from-[#1E1B2E] to-[#2D2B4A] rounded-2xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col justify-center h-[400px]">
                            <div className="absolute top-0 right-0 p-48 bg-indigo-500/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>

                            <div className="relative z-10">
                                <h3 className="text-2xl font-black flex items-center mb-4 tracking-tight">
                                    <Sparkles className="w-6 h-6 mr-3 text-yellow-400 animate-pulse" />
                                    Gemini Strategic Intelligence
                                </h3>
                                <p className="text-indigo-200 text-sm mb-6 leading-relaxed">
                                    Real-time operational analysis powered by advanced AI models. Detects SLA risks, agent bottlenecks, and financial recovery opportunities instanly.
                                </p>

                                <div className="space-y-3">
                                    <button
                                        onClick={generateAIInsights}
                                        disabled={isAiLoading}
                                        className="w-full bg-white hover:bg-indigo-50 text-[#1E1B2E] px-6 py-4 rounded-xl text-sm font-bold shadow-lg shadow-indigo-900/50 transition-all flex items-center justify-center transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:transform-none"
                                    >
                                        {isAiLoading ? (
                                            <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#1E1B2E] mr-2"></div> Analyzing Data...</>
                                        ) : (
                                            <><Sparkles className="w-4 h-4 mr-2" /> Generate Operational Report</>
                                        )}
                                    </button>

                                    {aiInsight && (
                                        <button
                                            onClick={() => setAiInsight(null)}
                                            className="w-full text-center text-xs text-indigo-300 hover:text-white underline"
                                        >
                                            Clear Current Insights
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 4. Upload & Legacy Model Config (Collapsible or Secondary) */}
                    <div className="mb-8">
                        <details className="group">
                            <summary className="flex items-center cursor-pointer list-none text-sm font-bold text-slate-500 hover:text-[#FF6600] transition-colors mb-4">
                                <span className="mr-2 group-open:rotate-90 transition-transform">▶</span>
                                Manage Uploaded Model Files (Legacy/Manual)
                            </summary>
                            <div className="animate-in slide-in-from-top-2">
                                <ModelManagement />
                            </div>
                        </details>
                    </div>

                    {/* 5. Hierarchy & Audit (Master Prompt) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <HierarchyVisualizer />
                        <AuditLogPanel />
                    </div>

                    {/* AI Insights Display Area (If generated) */}
                    {aiInsight && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* Executive Summary */}
                            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm col-span-1 md:col-span-2 lg:col-span-4 border-l-4 border-indigo-500">
                                <h4 className="text-indigo-500 text-xs font-bold uppercase tracking-widest mb-2">Executive Summary</h4>
                                <p className="text-lg font-medium text-slate-800 leading-relaxed">{aiInsight.summary}</p>
                            </div>

                            {/* Risks */}
                            <div className="bg-red-50 rounded-xl p-5 border border-red-100">
                                <h4 className="text-red-500 text-xs font-bold uppercase tracking-widest mb-3 flex items-center">
                                    <AlertTriangle className="w-4 h-4 mr-2" /> Critical Risks
                                </h4>
                                <ul className="space-y-2">
                                    {aiInsight.risks?.map((risk, i) => (
                                        <li key={i} className="text-sm font-medium text-slate-700 flex items-start">
                                            <span className="mr-2 text-red-500">•</span> {risk}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Opportunities */}
                            <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
                                <h4 className="text-emerald-500 text-xs font-bold uppercase tracking-widest mb-3 flex items-center">
                                    <TrendingUp className="w-4 h-4 mr-2" /> Opportunities
                                </h4>
                                <ul className="space-y-2">
                                    {aiInsight.opportunities?.map((opp, i) => (
                                        <li key={i} className="text-sm font-medium text-slate-700 flex items-start">
                                            <span className="mr-2 text-emerald-500">•</span> {opp}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Actions */}
                            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100 col-span-1 md:col-span-2">
                                <h4 className="text-blue-500 text-xs font-bold uppercase tracking-widest mb-3 flex items-center">
                                    <CheckCircle className="w-4 h-4 mr-2" /> Recommended Actions
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {aiInsight.actionItems?.map((action, i) => (
                                        <div key={i} className="bg-white/60 rounded-lg p-3 text-sm font-medium text-slate-700 flex items-center border border-blue-100">
                                            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3 text-xs font-bold flex-shrink-0">
                                                {i + 1}
                                            </div>
                                            {action}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col min-h-[500px]">
                        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between md:items-center gap-4">
                            <div className="flex space-x-2 overflow-x-auto">
                                {['All', 'Pending', 'In Progress', 'Submitted', 'Completed'].map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search cases or agents..."
                                    className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 w-64"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-x-auto">
                            {loading ? (
                                <div className="p-12 text-center text-slate-400">Loading operational data...</div>
                            ) : filteredWorks.length === 0 ? (
                                <div className="p-12 text-center text-slate-400">
                                    <FileStack className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                    <p>No cases found matching this filter.</p>
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-xs font-semibold text-slate-400 border-b border-slate-100 uppercase tracking-wider">
                                            <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Case Details</th>
                                            <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                                            <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Status & Priority</th>
                                            <th className="px-6 py-4">Assigned DCA</th>
                                            <th className="px-6 py-4">Timeline</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {filteredWorks.map(work => (
                                            <tr key={work.id} className="hover:bg-slate-50/80 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="w-2 h-2 rounded-full bg-slate-300 mr-3"></div>
                                                        <div>
                                                            <p className="font-bold text-slate-800 text-sm">{work.title}</p>
                                                            <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">{work.description}</p>
                                                            <span className="text-[10px] font-mono text-slate-400">ID: {work.caseId}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <span className="font-bold text-slate-700">
                                                        {work.currency === 'INR' ? '₹' :
                                                            work.currency === 'USD' ? '$' :
                                                                work.currency === 'EUR' ? '€' :
                                                                    work.currency === 'GBP' ? '£' :
                                                                        work.currency === 'AED' ? 'د.إ' : ''}
                                                        {' '}{work.amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col items-start gap-1">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyle(work.status)}`}>
                                                            {work.status}
                                                        </span>
                                                        {work.priority === 'Critical' && (
                                                            <span className="flex items-center text-[10px] font-bold text-red-600">
                                                                <AlertTriangle className="w-3 h-3 mr-1" /> High SLA Risk
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold mr-2">
                                                            {work.assignedTo?.name?.charAt(0) || '?'}
                                                        </div>
                                                        <span className="text-sm text-slate-600">{work.assignedTo?.name || 'Unassigned'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-xs text-slate-500">
                                                        <div className="flex items-center mb-1">
                                                            <Clock className="w-3 h-3 mr-1.5" />
                                                            Due: {new Date(work.dueDate).toLocaleDateString()}
                                                        </div>
                                                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                            <div className={`h-full rounded-full w-2/3 ${work.priority === 'Critical' ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end space-x-2 transition-opacity">
                                                        <button
                                                            onClick={() => setViewingProofsWork(work)}
                                                            className="p-1.5 text-slate-400 hover:text-indigo-600 bg-white hover:bg-indigo-50 border border-slate-200 rounded-md transition-colors relative"
                                                            title="View Proofs"
                                                        >
                                                            <Paperclip className="w-4 h-4" />
                                                            {work.proofs?.length > 0 && (
                                                                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
                                                                </span>
                                                            )}
                                                        </button>
                                                        <button
                                                            onClick={() => { setEditingWork(work); setIsModalOpen(true); }}
                                                            className="p-1.5 text-slate-400 hover:text-amber-600 bg-white hover:bg-amber-50 border border-slate-200 rounded-md transition-colors"
                                                            title="Edit Assignment"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => { setTaskToDelete(work.id); setIsDeleteModalOpen(true); }}
                                                            className="p-1.5 text-slate-400 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 rounded-md transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {/* Managers View Overlay (Simple conditional for now to avoid massive refactor) */}
            {location.pathname === '/admin/managers' && (
                <div className="absolute inset-0 bg-slate-50 z-10 flex flex-col h-full overflow-hidden left-20 md:left-64">
                    <header className="h-16 bg-white border-b border-slate-200 flex justify-between items-center px-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-800">DCA Managers Management</h2>
                        <button
                            onClick={() => setIsManagerModalOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center shadow-md shadow-indigo-200 transition-transform active:scale-95"
                        >
                            <Plus className="w-4 h-4 mr-2" /> Add Manager
                        </button>
                    </header>
                    <div className="p-8 overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {managers.map(manager => (
                                <ManagerCard
                                    key={manager.id}
                                    manager={manager}
                                    onBlock={() => toggleManagerBlock(manager.id, !manager.isBlocked)}
                                    onDelete={() => handleDeleteManager(manager.id)}
                                    onViewDetails={() => setViewingManager(manager)}
                                />
                            ))}
                            {managers.length === 0 && (
                                <div className="col-span-full text-center py-12 text-slate-400">
                                    No managers found. Create one to get started.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modals */}
            <ManagerDetailsModal
                manager={viewingManager}
                onClose={() => { setViewingManager(null); setPasswordReset({ newPassword: '', success: false }); }}
                passwordReset={passwordReset}
                setPasswordReset={setPasswordReset}
                onResetPassword={handleResetManagerPassword}
            />

            <CreateManagerModal
                isOpen={isManagerModalOpen}
                onClose={() => setIsManagerModalOpen(false)}
                onManagerCreated={(newManager) => setManagers(prev => [newManager, ...prev])}
            />
            <CreateWorkModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingWork(null); }}
                onWorkCreated={(newWork) => { /* Handled via socket */ }}
                initialData={editingWork}
            />

            {/* View Proofs Modal */}
            {viewingProofsWork && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Submitted Proofs</h3>
                                <p className="text-xs text-slate-500 font-mono mt-0.5">{viewingProofsWork.title}</p>
                            </div>
                            <button onClick={() => setViewingProofsWork(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto bg-slate-50/30 flex-1">
                            {viewingProofsWork.proofs && viewingProofsWork.proofs.length > 0 ? (
                                <div className="grid grid-cols-2 gap-4">
                                    {viewingProofsWork.proofs.map(proof => (
                                        <div key={proof.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group relative">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center space-x-2">
                                                    <div className={`p-2 rounded-lg ${proof.fileType === 'IMAGE' ? 'bg-blue-50 text-blue-500' : 'bg-purple-50 text-purple-500'}`}>
                                                        {proof.fileType === 'IMAGE' ? <Image className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]" title={proof.fileName}>{proof.fileName}</p>
                                                        <p className="text-[10px] text-slate-400">{new Date(proof.uploadedAt).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {proof.fileType === 'IMAGE' && (
                                                <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden mb-3 border border-slate-100 relative group-hover:border-slate-300 transition-colors flex items-center justify-center">
                                                    <ImageWithFallback
                                                        src={`${API_BASE_URL}${proof.fileUrl}`.replace(/([^:]\/)\/+/g, "$1")}
                                                        alt={proof.fileName}
                                                    />
                                                </div>
                                            )}

                                            <a
                                                href={`${API_BASE_URL}${proof.fileUrl}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="block w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-bold text-center rounded-lg border border-slate-200 transition-colors"
                                            >
                                                View Original
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <FileStack className="w-8 h-8 text-slate-300" />
                                    </div>
                                    <p className="text-slate-500 font-medium">No proofs uploaded yet.</p>
                                    <p className="text-slate-400 text-xs mt-1">Files uploaded by agents will appear here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 text-center">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Trash2 className="w-6 h-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Assignment?</h3>
                            <p className="text-slate-500 text-sm mb-6">
                                This will remove the case assignment and all associated audit logs. This action is irreversible.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => { setIsDeleteModalOpen(false); setTaskToDelete(null); }}
                                    className="flex-1 py-2 rounded-lg font-semibold text-slate-600 hover:bg-slate-50 border border-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteTask}
                                    className="flex-1 py-2 rounded-lg font-semibold bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-200 transition-all"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* AI Recovery Analysis Modal */}
            <RecoveryAnalysisModal
                isOpen={showRecoveryModal}
                onClose={() => setShowRecoveryModal(false)}
                defaultValues={mlDefaultValues}
            />

            {/* AI Floating Button */}
            <button
                onClick={() => setIsAiSidebarOpen(true)}
                className="fixed bottom-8 right-8 bg-gradient-to-r from-indigo-600 to-violet-600 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-40 group animate-bounce-slow"
            >
                <div className="absolute inset-0 bg-white/20 rounded-full animate-ping opacity-75 group-hover:opacity-100"></div>
                <Lightbulb className="w-6 h-6 relative z-10" />
            </button>

            {/* AI Tips Sidebar */}
            <AiTipsSidebar
                isOpen={isAiSidebarOpen}
                onClose={() => setIsAiSidebarOpen(false)}
                works={works}
            />
        </div >
    );
}

// Sub-components
function StatCard({ title, value, icon, trend, alert }) {
    return (
        <div className={`bg-white p-5 rounded-xl border ${alert ? 'border-red-200 shadow-red-50' : 'border-slate-100'} shadow-sm flex flex-col justify-between h-32`}>
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{title}</p>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
                </div>
                <div className={`p-2 rounded-lg ${alert ? 'bg-red-100' : 'bg-slate-50'}`}>{icon}</div>
            </div>
            <div className={`text-xs font-medium ${alert ? 'text-red-600' : 'text-emerald-600'}`}>
                {trend}
            </div>
        </div>
    );
}

function NavItem({ icon, label, active, sidebarOpen }) {
    return (
        <button className={`w-full flex items-center p-3 rounded-xl transition-all ${active ? 'bg-[#FF6600] text-white shadow-lg shadow-orange-900/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
            <span className="w-5 h-5">{icon}</span>
            {sidebarOpen && <span className="ml-3 font-medium text-sm">{label}</span>}
        </button>
    );
}

function ImageWithFallback({ src, alt }) {
    const [error, setError] = useState(false);

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full bg-slate-100 text-slate-400">
                <AlertTriangle className="w-8 h-8 mb-2 opacity-50" />
                <span className="text-[10px] font-medium uppercase tracking-wider">Image Error</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            onError={() => setError(true)}
            className="max-w-full max-h-full object-contain"
        />
    );
}

function ManagerDetailsModal({ manager, onClose, passwordReset, setPasswordReset, onResetPassword }) {
    if (!manager) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <ShieldCheck className="w-48 h-48 transform rotate-12" />
                    </div>
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-4 bg-white/10 hover:bg-white/20 rounded-full transition-all z-20 hover:rotate-90 hover:scale-110 shadow-lg border border-white/10"
                    >
                        <X className="w-8 h-8 text-white" />
                    </button>

                    <div className="relative z-10 flex items-center gap-6">
                        <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl font-black border border-white/20 shadow-xl">
                            {manager.name.charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold mb-1">{manager.name}</h2>
                            <p className="text-slate-300 font-medium flex items-center gap-2">
                                @{manager.username}
                                <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                    MANAGER
                                </span>
                            </p>
                            <div className="mt-4 flex gap-4 text-sm text-slate-400">
                                <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg">
                                    <Clock className="w-4 h-4" />
                                    Joined {new Date(manager.createdAt).toLocaleDateString()}
                                </span>
                                <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold ${manager.isBlocked ? 'bg-red-500/20 text-red-200' : 'bg-emerald-500/20 text-emerald-200'}`}>
                                    <CheckCircle className="w-4 h-4" />
                                    {manager.isBlocked ? 'Blocked' : 'Active Status'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 overflow-y-auto">
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-6">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-indigo-600" />
                            Security & Access
                        </h3>
                        <div className="space-y-4">
                            <div className="p-4 bg-white rounded-xl border border-slate-200">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Reset Password</label>
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        placeholder="Enter new password..."
                                        className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={passwordReset.newPassword}
                                        onChange={(e) => setPasswordReset({ ...passwordReset, newPassword: e.target.value })}
                                    />
                                    <button
                                        onClick={() => onResetPassword(manager.id)}
                                        className={`px-4 py-2 rounded-lg font-bold text-sm transition-all text-white ${passwordReset.success ? 'bg-emerald-500 shadow-emerald-200' : 'bg-slate-800 hover:bg-slate-900 shadow-lg'}`}
                                    >
                                        {passwordReset.success ? 'Password Updated!' : 'Update Password'}
                                    </button>
                                </div>
                                <p className="text-xs text-slate-400 mt-2">
                                    <AlertTriangle className="w-3 h-3 inline mr-1" />
                                    Admin can override the manager's password here.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ManagerCard({ manager, onBlock, onDelete, onViewDetails }) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-6">
                <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner group-hover:scale-110 transition-transform">
                        {manager.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800">{manager.name}</h3>
                        <p className="text-slate-400 text-sm font-medium">@{manager.username}</p>
                        {manager.isBlocked && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full mt-1 inline-block">BLOCKED</span>}
                    </div>
                </div>
                <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-300 hover:text-slate-600 transition-colors">
                    <MoreVertical className="w-5 h-5" />
                </button>
            </div>
            <div className="space-y-4 mb-6">
                <div className="flex items-center text-slate-500 text-sm">
                    <Clock className="w-4 h-4 mr-2" />
                    Joined: {new Date(manager.createdAt).toLocaleDateString()}
                </div>
            </div>

            <div className="flex gap-2 mt-4">
                <button
                    onClick={onViewDetails}
                    className="flex-1 py-3 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 font-bold rounded-xl transition-all flex items-center justify-center"
                >
                    View Portfolio
                </button>
                <button
                    onClick={onBlock}
                    className={`px-4 py-3 rounded-xl font-bold transition-all flex items-center justify-center ${manager.isBlocked
                        ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                        }`}
                    title={manager.isBlocked ? "Unblock" : "Block"}
                >
                    {manager.isBlocked ? 'Unblock' : 'Block'}
                </button>
                <button
                    onClick={onDelete}
                    className="px-4 py-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl font-bold transition-all flex items-center justify-center"
                    title="Delete"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}