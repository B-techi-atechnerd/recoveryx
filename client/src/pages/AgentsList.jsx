import React, { useState, useEffect } from 'react';
import {
    Users, UserPlus, Search, MoreVertical, Mail,
    Phone, Clock, CheckCircle, AlertCircle, LayoutDashboard,
    FileStack, ShieldCheck, Menu, X, LogOut, ChevronRight, Trash2, Lock, Briefcase
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../constants';
import CreateAgentModal from '../components/CreateAgentModal';

export default function AgentsList() {
    const { token, logout, user: adminUser } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [agents, setAgents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeModal, setActiveModal] = useState(false);

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        try {
            const res = await fetch(`${API_URL}/auth/agents`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) throw new Error('Failed to fetch agents');

            const data = await res.json();

            if (Array.isArray(data)) {
                setAgents(data);
            } else {
                setAgents([]);
            }
        } catch (err) {
            console.error('Failed to fetch agents:', err);
            setAgents([]); // Fallback to empty array to prevent crash
        } finally {
            setLoading(false);
        }
    };

    const [confirmation, setConfirmation] = useState({
        isOpen: false,
        type: null, // 'BLOCK' or 'DELETE'
        title: '',
        message: '',
        onConfirm: null
    });

    const initBlockToggle = (agent) => {
        setConfirmation({
            isOpen: true,
            type: 'BLOCK',
            title: agent.isBlocked ? 'Unblock Agent?' : 'Block Agent?',
            message: `Are you sure you want to ${agent.isBlocked ? 'unblock' : 'block'} ${agent.name}? ${agent.isBlocked ? 'They will regain access.' : 'They will lose access immediately.'}`,
            onConfirm: () => toggleBlock(agent.id, !agent.isBlocked)
        });
    };

    const initDelete = (agent) => {
        setConfirmation({
            isOpen: true,
            type: 'DELETE',
            title: 'Delete Agent Account?',
            message: `This will permanently delete ${agent.name} and reassign all their 25 active cases to Admin. This action cannot be undone.`,
            onConfirm: () => handleDeleteAgent(agent.id)
        });
    };

    const toggleBlock = async (agentId, isBlocked) => {
        try {
            await fetch(`${API_URL}/auth/users/${agentId}/block`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ isBlocked })
            });
            setAgents(prev => prev.map(a => a.id === agentId ? { ...a, isBlocked } : a));
            setConfirmation({ ...confirmation, isOpen: false });
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteAgent = async (agentId) => {
        try {
            const res = await fetch(`${API_URL}/auth/users/${agentId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) throw new Error('Failed to delete agent');

            setAgents(prev => prev.filter(a => a.id !== agentId));
            setConfirmation({ ...confirmation, isOpen: false });
        } catch (err) {
            console.error(err);
            alert('Error deleting agent');
        }
    };

    // ... existing filter logic ...
    const filteredAgents = agents.filter(agent =>
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const [portfolioModal, setPortfolioModal] = useState({
        isOpen: false,
        agent: null
    });

    const [passwordReset, setPasswordReset] = useState({
        newPassword: '',
        success: false
    });

    const handleResetPassword = async (agentId) => {
        if (!passwordReset.newPassword) return;
        try {
            const res = await fetch(`${API_URL}/auth/users/${agentId}/reset-password`, {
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
        }
    };

    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
            {/* ... Sidebar and Header remain same ... */}
            <aside className={`bg-[#1E1B2E] text-white transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} flex flex-col shadow-2xl z-20`}>
                <div className="h-16 flex items-center justify-center border-b border-white/10">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-[#FF6600] rounded-lg flex items-center justify-center shadow-lg transform rotate-3">
                            <ShieldCheck className="w-5 h-5 text-white" />
                        </div>
                        {sidebarOpen && <span className="text-xl font-black tracking-tighter italic">Recover<span className="text-[#FF6600]">X</span></span>}
                    </div>
                </div>

                <nav className="flex-1 py-6 space-y-2 px-3">
                    <Link to={adminUser?.role === 'DCA_MANAGER' ? '/manager/dashboard' : '/admin'}>
                        <NavItem icon={<LayoutDashboard />} label="Dashboard" active={location.pathname.includes('/dashboard') || location.pathname === '/admin'} sidebarOpen={sidebarOpen} />
                    </Link>
                    <Link to={adminUser?.role === 'DCA_MANAGER' ? '/manager/cases' : '/admin/cases'}>
                        <NavItem icon={<FileStack />} label="Case Registry" active={location.pathname.includes('/cases')} sidebarOpen={sidebarOpen} />
                    </Link>
                    <Link to={adminUser?.role === 'DCA_MANAGER' ? '/manager/agents' : '/admin/agents'}>
                        <NavItem icon={<Users />} label="Agents (DCA)" active={location.pathname.includes('/agents')} sidebarOpen={sidebarOpen} />
                    </Link>
                    {adminUser?.role === 'ADMIN' && (
                        <>
                            <Link to="/admin/managers">
                                <NavItem icon={<Briefcase />} label="Managers" active={location.pathname === '/admin/managers'} sidebarOpen={sidebarOpen} />
                            </Link>
                            <Link to="/admin/logs">
                                <NavItem icon={<ShieldCheck />} label="Governance Logs" active={location.pathname === '/admin/logs'} sidebarOpen={sidebarOpen} />
                            </Link>
                        </>
                    )}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                    >
                        <LogOut className="w-5 h-5" />
                        {sidebarOpen && <span className="font-medium">Sign Out</span>}
                    </button>
                </div>
            </aside>

            {/* --- MAIN CONTENT --- */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="h-16 bg-white border-b border-slate-200 flex justify-between items-center px-8 shadow-sm">
                    <div className="flex items-center space-x-4">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                            {sidebarOpen ? <X className="w-5 h-5 text-slate-500" /> : <Menu className="w-5 h-5 text-slate-500" />}
                        </button>
                        <h2 className="text-xl font-bold text-slate-800">DCA Agent Management</h2>
                    </div>
                    <button
                        onClick={() => setActiveModal(true)}
                        className="bg-[#4D148C] hover:bg-[#3d1070] text-white px-5 py-2.5 rounded-xl font-bold flex items-center shadow-lg shadow-indigo-100 transition-all transform active:scale-95"
                    >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Create New Agent
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-8">
                    {/* Search & Stats */}
                    <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search agents by name or username..."
                                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex space-x-4 text-sm">
                            <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-bold border border-indigo-100">
                                Total Agents: {agents.length}
                            </div>
                            <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg font-bold border border-emerald-100">
                                Active Field Force: {agents.length}
                            </div>
                        </div>
                    </div>

                    {/* Agents Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            Array(6).fill(0).map((_, i) => (
                                <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-2xl"></div>
                            ))
                        ) : filteredAgents.length > 0 ? (
                            filteredAgents.map(agent => (
                                <AgentCard
                                    key={agent.id}
                                    agent={agent}
                                    currentUser={adminUser}
                                    onBlock={() => initBlockToggle(agent)}
                                    onDelete={() => initDelete(agent)}
                                    onViewPortfolio={() => setPortfolioModal({ isOpen: true, agent })}
                                />
                            ))
                        ) : (
                            <div className="col-span-full py-20 text-center text-slate-400">
                                <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                <p className="text-xl font-medium">No agents found matching your search</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <CreateAgentModal
                isOpen={activeModal}
                onClose={() => setActiveModal(false)}
                onAgentCreated={(newAgent) => {
                    setAgents(prev => [...prev, { ...newAgent, activeCases: 0, completedCases: 0, totalCases: 0 }]);
                    fetchAgents();
                }}
            />

            {/* Custom Confirmation Modal */}
            {confirmation.isOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 text-center">
                            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${confirmation.type === 'DELETE' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                                {confirmation.type === 'DELETE' ? <Trash2 className="w-7 h-7" /> : <AlertCircle className="w-7 h-7" />}
                            </div>
                            <h3 className="text-xl font-black text-slate-800 mb-2">{confirmation.title}</h3>
                            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                                {confirmation.message}
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setConfirmation({ ...confirmation, isOpen: false })}
                                    className="flex-1 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 border border-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmation.onConfirm}
                                    className={`flex-1 py-3 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 ${confirmation.type === 'DELETE'
                                        ? 'bg-red-600 hover:bg-red-700 shadow-red-200'
                                        : 'bg-amber-500 hover:bg-amber-600 shadow-amber-200'
                                        }`}
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Portfolio / Details Modal */}
            {portfolioModal.isOpen && portfolioModal.agent && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <ShieldCheck className="w-48 h-48 transform rotate-12" />
                            </div>
                            <button
                                onClick={() => setPortfolioModal({ isOpen: false, agent: null })}
                                className="absolute top-4 right-4 p-4 bg-white/10 hover:bg-white/20 rounded-full transition-all z-20 hover:rotate-90 hover:scale-110 shadow-lg border border-white/10"
                                aria-label="Close Modal"
                            >
                                <X className="w-8 h-8 text-white" />
                            </button>

                            <div className="relative z-10 flex items-center gap-6">
                                <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl font-black border border-white/20 shadow-xl">
                                    {portfolioModal.agent.name.charAt(0)}
                                </div>
                                <div>
                                    <h2 className="text-3xl font-bold mb-1">{portfolioModal.agent.name}</h2>
                                    <p className="text-slate-300 font-medium flex items-center gap-2">
                                        @{portfolioModal.agent.username}
                                        <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
                                            {portfolioModal.agent.role}
                                        </span>
                                    </p>
                                    <div className="mt-4 flex gap-4 text-sm text-slate-400">
                                        <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg">
                                            <Clock className="w-4 h-4" />
                                            Joined {new Date(portfolioModal.agent.joinedDate).toLocaleDateString()}
                                        </span>
                                        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold ${portfolioModal.agent.isBlocked ? 'bg-red-500/20 text-red-200' : 'bg-emerald-500/20 text-emerald-200'
                                            }`}>
                                            <CheckCircle className="w-4 h-4" />
                                            {portfolioModal.agent.isBlocked ? 'Blocked' : 'Active Status'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-8 overflow-y-auto">
                            <div className="grid grid-cols-3 gap-4 mb-8">
                                <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100 text-center">
                                    <h4 className="text-indigo-900/60 font-bold text-sm uppercase mb-1">Active Cases</h4>
                                    <p className="text-4xl font-black text-indigo-600">{portfolioModal.agent.activeCases}</p>
                                </div>
                                <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100 text-center">
                                    <h4 className="text-emerald-900/60 font-bold text-sm uppercase mb-1">Completed</h4>
                                    <p className="text-4xl font-black text-emerald-600">{portfolioModal.agent.completedCases}</p>
                                </div>
                                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-center">
                                    <h4 className="text-slate-500 font-bold text-sm uppercase mb-1">Total Assigned</h4>
                                    <p className="text-4xl font-black text-slate-700">{portfolioModal.agent.totalCases}</p>
                                </div>
                            </div>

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
                                                placeholder="Enter new password to reset..."
                                                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                                value={passwordReset.newPassword}
                                                onChange={(e) => setPasswordReset({ ...passwordReset, newPassword: e.target.value })}
                                            />
                                            <button
                                                onClick={() => handleResetPassword(portfolioModal.agent.id)}
                                                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all text-white ${passwordReset.success ? 'bg-emerald-500 shadow-emerald-200' : 'bg-slate-800 hover:bg-slate-900 shadow-lg'
                                                    }`}
                                            >
                                                {passwordReset.success ? 'Password Updated!' : 'Update Password'}
                                            </button>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-2">
                                            <AlertCircle className="w-3 h-3 inline mr-1" />
                                            Admin can override the agent's password here. The old password cannot be retrieved.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function AgentCard({ agent, onBlock, onDelete, onViewPortfolio, currentUser }) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-6">
                <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner group-hover:scale-110 transition-transform">
                        {agent.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-slate-800">{agent.name}</h3>
                        <p className="text-slate-400 text-sm font-medium">@{agent.username}</p>
                        {agent.isBlocked && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full mt-1 inline-block">BLOCKED</span>}
                    </div>
                </div>
                <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-300 hover:text-slate-600 transition-colors">
                    <MoreVertical className="w-5 h-5" />
                </button>
            </div>
            <Link to={currentUser?.role === 'DCA_MANAGER' ? '/manager/dashboard' : '/admin'} className="flex items-center text-slate-500 hover:text-indigo-600 transition-colors mb-8 group w-fit">
                <ChevronRight className="w-5 h-5 rotate-180 mr-1 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
            </Link>

            <div className="space-y-4 mb-6">
                <div className="flex items-center text-slate-500 text-sm">
                    <Clock className="w-4 h-4 mr-2" />
                    Joined: {new Date(agent.joinedDate).toLocaleDateString()}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-2 py-4 border-y border-slate-50 mb-6">
                <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Active</p>
                    <p className="text-xl font-black text-amber-500">{agent.activeCases}</p>
                </div>
                <div className="text-center border-x border-slate-50">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Closed</p>
                    <p className="text-xl font-black text-emerald-500">{agent.completedCases}</p>
                </div>
                <div className="text-center">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Target</p>
                    <p className="text-xl font-black text-indigo-500">{agent.totalCases}</p>
                </div>
            </div>

            <div className="flex gap-2">
                <button
                    onClick={onViewPortfolio}
                    className="flex-1 py-3 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 font-bold rounded-xl transition-all flex items-center justify-center group/btn">
                    View Portfolio
                </button>
                <div className="flex gap-2">
                    <button
                        onClick={onBlock}
                        className={`px-4 py-3 rounded-xl font-bold transition-all flex items-center justify-center ${agent.isBlocked
                            ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                            }`}
                        title={agent.isBlocked ? "Unblock Agent" : "Block Agent"}
                    >
                        {agent.isBlocked ? 'Unblock' : 'Block'}
                    </button>
                    <button
                        onClick={onDelete}
                        className="px-4 py-3 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl font-bold transition-all flex items-center justify-center"
                        title="Delete Agent"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}



function NavItem({ icon, label, active, sidebarOpen }) {
    return (
        <div className={`
            flex items-center space-x-3 p-3.5 rounded-xl cursor-pointer transition-all duration-300
            ${active ? 'bg-[#FF6600] text-white shadow-lg shadow-orange-900/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}
        `}>
            <div className={`${active ? 'scale-110' : ''} transition-transform`}>
                {React.cloneElement(icon, { size: 20 })}
            </div>
            {sidebarOpen && <span className="font-semibold">{label}</span>}
            {!sidebarOpen && active && <div className="absolute left-0 w-1.5 h-6 bg-white rounded-r-full" />}
        </div>
    );
}
