import React, { useState, useEffect, useMemo } from 'react';
import {
    FileStack, Plus, Search, Filter, MoreVertical,
    Calendar, Clock, CheckCircle, AlertCircle, LayoutDashboard,
    Users, ShieldCheck, Menu, X, LogOut, ChevronRight, Paperclip, Trash2, Pencil, Image, FileText, Briefcase
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { API_URL, API_BASE_URL } from '../constants';
import CreateWorkModal from '../components/CreateWorkModal';

export default function CaseRegistry() {
    const { token, logout, user: adminUser } = useAuth();
    const socket = useSocket();
    const location = useLocation();
    const navigate = useNavigate();

    const [works, setWorks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [editingWork, setEditingWork] = useState(null);
    const [viewingProofsWork, setViewingProofsWork] = useState(null);

    useEffect(() => {
        fetchWorks();
    }, []);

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
        try {
            const res = await fetch(`${API_URL}/works?userId=${adminUser.id}&role=ADMIN`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (Array.isArray(data)) setWorks(data);
        } catch (err) {
            console.error('Failed to fetch works:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTask = async (workId) => {
        // Optimistic update
        const previousWorks = [...works];
        setWorks(prev => prev.filter(w => w.id !== workId));
        setDeleteConfirm(null);

        try {
            const res = await fetch(`${API_URL}/works/${workId}?userId=${adminUser.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!res.ok) {
                // Revert on failure
                throw new Error('Delete failed');
            }
        } catch (err) {
            console.error('Delete failed:', err);
            // Revert state
            setWorks(previousWorks);
            alert('Failed to delete task. Please try again.');
        }
    };

    const filteredWorks = useMemo(() => {
        return works.filter(w => {
            const matchesSearch =
                w.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                w.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (w.assignedTo?.name || '').toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = statusFilter === 'All' || w.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [works, searchTerm, statusFilter]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
            {/* --- SIDEBAR --- */}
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
                    <button onClick={handleLogout} className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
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
                        <h2 className="text-xl font-bold text-slate-800">Case Registry</h2>
                    </div>
                    <button
                        onClick={() => { setEditingWork(null); setIsModalOpen(true); }}
                        className="bg-[#FF6600] hover:bg-[#e65c00] text-white px-5 py-2.5 rounded-xl font-bold flex items-center shadow-lg shadow-orange-100 transition-all transform active:scale-95"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Register New Case
                    </button>
                </header>

                <main className="flex-1 overflow-hidden flex flex-col p-8">
                    {/* Toolbar */}
                    <div className="bg-white rounded-t-2xl border-x border-t border-slate-200 p-5 flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex space-x-2 overflow-x-auto pb-1 md:pb-0 w-full md:w-auto">
                            {['All', 'Pending', 'In Progress', 'Submitted', 'Completed'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setStatusFilter(f)}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${statusFilter === f ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search by case ID, title or agent..."
                                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="flex-1 bg-white border-x border-b border-slate-200 rounded-b-2xl overflow-hidden shadow-sm flex flex-col">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Case Details</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                                        <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Status & Priority</th>
                                        <th className="px-6 py-4">Assigned DCA</th>
                                        <th className="px-6 py-4">Timeline</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {loading ? (
                                        <tr><td colSpan="6" className="p-12 text-center text-slate-400">Loading registry data...</td></tr>
                                    ) : filteredWorks.length > 0 ? (
                                        filteredWorks.map(work => (
                                            <tr key={work.id} className="hover:bg-slate-50/80 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className="font-bold text-slate-800">{work.title}</p>
                                                        <p className="text-xs font-medium text-slate-400">ID: {work.caseId}</p>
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
                                                    <div className="flex flex-col space-y-1.5">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold w-fit ${work.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                                            work.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                                                            }`}>
                                                            {work.status}
                                                        </span>
                                                        <span className={`text-[10px] font-black uppercase tracking-tighter ${work.priority === 'Critical' ? 'text-red-500' :
                                                            work.priority === 'High' ? 'text-orange-500' : 'text-slate-400'
                                                            }`}>
                                                            {work.priority} Priority
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold mr-2">
                                                            {(work.assignedTo?.name || "U").charAt(0)}
                                                        </div>
                                                        <span className="text-sm text-slate-600">{work.assignedTo?.name || "Unassigned"}</span>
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
                                                            onClick={() => setDeleteConfirm(work)}
                                                            className="p-1.5 text-slate-400 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 rounded-md transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="6" className="p-12 text-center text-slate-400">No cases found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div >

            <CreateWorkModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setEditingWork(null); }}
                onWorkCreated={(newWork) => { /* Socket handles update */ }}
                initialData={editingWork}
            />

            {/* View Proofs Modal */}
            {
                viewingProofsWork && (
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
                                                            <p className="text-xs text-slate-400">{new Date(proof.uploadedAt).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {proof.fileType === 'IMAGE' && (
                                                    <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden mb-3 border border-slate-100 relative group-hover:border-slate-300 transition-colors flex items-center justify-center">
                                                        <img
                                                            src={`${API_BASE_URL}${proof.fileUrl}`.replace(/([^:]\/)\/+/g, "$1")}
                                                            alt={proof.fileName}
                                                            className="max-w-full max-h-full object-contain"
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
                )
            }

            {/* Custom Delete Modal */}
            {
                deleteConfirm && (
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-8 text-center">
                                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Trash2 className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-black text-slate-800 mb-2">Delete Assignment?</h3>
                                <p className="text-slate-500 text-sm mb-6">This will remove the case assignment and all associated audit logs. This action is irreversible.</p>
                                <div className="flex space-x-3">
                                    <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors">Cancel</button>
                                    <button onClick={() => handleDeleteTask(deleteConfirm.id)} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-red-200">Delete</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}

function NavItem({ icon, label, active, sidebarOpen }) {
    return (
        <div className={`
            flex items-center space-x-3 p-3.5 rounded-xl cursor-pointer transition-all duration-300
            ${active ? 'bg-[#FF6600] text-white shadow-lg shadow-orange-900/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}
        `}>
            {React.cloneElement(icon, { size: 20 })}
            {sidebarOpen && <span className="font-semibold">{label}</span>}
        </div>
    );
}
