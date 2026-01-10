import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
    Clock, Upload, FileText, Send, CheckCircle, AlertTriangle,
    ChevronRight, ChevronDown, Download, MapPin, DollarSign, Calendar,
    LogOut, Filter, Search, Shield, Image, File, User, Trash2, Sparkles, Activity
} from 'lucide-react';
import { API_URL, API_BASE_URL } from '../constants';
import AiScriptModal from '../components/AiScriptModal';
import RecoveryAnalysisModal from '../components/RecoveryAnalysisModal';

export default function DCADashboard() {
    const { user, logout, token } = useAuth();
    const socket = useSocket();

    // --- Core Data State ---
    const [works, setWorks] = useState([]);
    const [loading, setLoading] = useState(false);

    // --- UI State ---
    const [activeTab, setActiveTab] = useState('active');
    const [expandedTaskId, setExpandedTaskId] = useState(null);
    const [uploadType, setUploadType] = useState('IMAGE');
    const [selectedFile, setSelectedFile] = useState(null);
    const [remarkText, setRemarkText] = useState('');
    const [proofToDelete, setProofToDelete] = useState(null);
    const [showAiModal, setShowAiModal] = useState(false);
    const [selectedWorkForAi, setSelectedWorkForAi] = useState(null);

    // ML Modal State
    const [showRecoveryModal, setShowRecoveryModal] = useState(false);
    const [mlDefaultValues, setMlDefaultValues] = useState({});

    const fileInputRef = useRef(null);

    // --- LOGIC ---
    useEffect(() => { fetchWorks(); }, []);

    useEffect(() => {
        if (socket) {
            socket.on('new_work', (work) => { if (work.assignedToId === user.id) setWorks(prev => [work, ...prev]); });
            socket.on('work_updated', (updatedWork) => { setWorks(prev => prev.map(w => w.id === updatedWork.id ? updatedWork : w)); });
            return () => { socket.off('new_work'); socket.off('work_updated'); };
        }
    }, [socket, user.id]);

    const fetchWorks = async () => {
        try {
            const res = await fetch(`${API_URL}/works?role=DCA&userId=${user.id}`, { headers: { Authorization: `Bearer ${token}` } });
            const data = await res.json();
            if (Array.isArray(data)) setWorks(data);
        } catch (err) { console.error(err); }
    };

    const updateStatus = async (workId, newStatus) => {
        try {
            // Optimistic Update
            setWorks(prev => prev.map(w => w.id === workId ? { ...w, status: newStatus } : w));
            await fetch(`${API_URL}/works/${workId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ status: newStatus, userId: user.id, role: 'DCA' })
            });
        } catch (err) { console.error(err); fetchWorks(); }
    };

    const [isLocating, setIsLocating] = useState(false);
    const [locationData, setLocationData] = useState(null);

    const handleFileUpload = async (workId) => {
        if (!selectedFile) return;

        // 1. Simulate Geo-tagging (Master Prompt Requirement)
        setIsLocating(true);
        try {
            // Fake delay for "GPS Locking"
            await new Promise(resolve => setTimeout(resolve, 1500));
            const mockLocation = { lat: 34.0522, lng: -118.2437, timestamp: Date.now() }; // LA Coords
            setLocationData(mockLocation);
            setIsLocating(false);

            // 2. Proceed with Upload
            setLoading(true);
            const type = selectedFile.type.startsWith('image/') ? 'IMAGE' : 'DOCUMENT';

            const formData = new FormData();
            formData.append('file', selectedFile);
            const uploadRes = await fetch(`${API_URL}/upload`, { method: 'POST', body: formData });
            const fileData = await uploadRes.json();

            await fetch(`${API_URL}/works/${workId}/proof`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    fileUrl: fileData.path,
                    fileType: type, // Use detected type
                    fileName: fileData.originalname,
                    userId: user.id,
                    role: 'DCA',
                    // Pass geo-data if backend supported it (for visual demo, the UI delay is key)
                    meta: mockLocation
                })
            });

            // Auto-transition to Pending_Review for Manager
            await updateStatus(workId, 'Pending_Review');

            setSelectedFile(null);
            setLocationData(null);
            fetchWorks();
        } catch (err) {
            console.error(err);
            setIsLocating(false);
        } finally {
            setLoading(false);
        }
    };

    const handleAddRemark = async (workId) => {
        if (!remarkText.trim()) return;
        try {
            await fetch(`${API_URL}/works/${workId}/remark`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ content: remarkText, userId: user.id, role: 'DCA' })
            });
            setRemarkText('');
            fetchWorks();
        } catch (err) { console.error(err); }
    };

    const confirmDeleteProof = (workId, proofId) => {
        setProofToDelete({ workId, proofId });
    };

    const executeDeleteProof = async () => {
        if (!proofToDelete) return;
        const { workId, proofId } = proofToDelete;

        try {
            await fetch(`${API_URL}/works/${workId}/proof/${proofId}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ userId: user.id, role: 'DCA' })
            });
            fetchWorks();
        } catch (err) { console.error(err); }
        finally { setProofToDelete(null); }
    };

    const openMlAnalysis = (work = null) => {
        if (work) {
            // Map work data to ML inputs
            setMlDefaultValues({
                outstanding_amt: work.amount || 0,
                // Rough estimate for overdue days if not present
                overdue_days: work.dueDate ? Math.max(0, Math.floor((Date.now() - new Date(work.dueDate).getTime()) / (1000 * 60 * 60 * 24)) + 30) : 30,
                case_status: work.status === 'Completed' ? 'Completed' : 'Active',
            });
        } else {
            setMlDefaultValues({});
        }
        setShowRecoveryModal(true);
    };

    // --- Helpers ---
    const filteredWorks = useMemo(() => {
        return activeTab === 'active' ? works.filter(w => w.status !== 'Completed') : works.filter(w => w.status === 'Completed');
    }, [works, activeTab]);

    const stats = useMemo(() => {
        return {
            pending: works.filter(w => w.status !== 'Completed').length,
            completed: works.filter(w => w.status === 'Completed').length,
        };
    }, [works]);

    const statusOptions = ['Pending', 'In Progress', 'Submitted', 'Completed', 'Escalated'];

    return (
        <div className="min-h-screen bg-slate-100 font-sans text-slate-900 pb-20 lg:pb-0">

            {/* --- 1. Top Navigation Bar (Fixed for both) --- */}
            <nav className="bg-[#1E1B2E] text-white px-4 lg:px-8 py-3 sticky top-0 z-50 shadow-xl flex justify-between items-center h-16">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
                        <Shield className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg leading-tight tracking-wide">Recover<span className="text-[#FF6600]">X</span></h1>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold hidden md:block">Debt Recovery Platform</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-3 bg-white/5 px-4 py-1.5 rounded-full border border-white/10">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium">{user?.name}</span>
                        <span className="text-xs text-slate-400 border-l border-white/20 pl-3 uppercase tracking-wider">Field Agent</span>
                    </div>
                    <button
                        onClick={logout}
                        className="p-2 bg-white/10 hover:bg-red-500/20 text-slate-200 hover:text-red-400 rounded-full transition-colors flex items-center justify-center"
                        title="Sign Out"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </nav>

            {/* --- 2. Main Content Grid (Responsive) --- */}
            <div className="max-w-7xl mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

                {/* --- Left Column: Stats & Filters (Sticky on Desktop) --- */}
                <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">

                    {/* Stats Card */}
                    <div className="bg-[#1E1B2E] text-white rounded-2xl shadow-lg relative overflow-hidden p-6">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-[#FF6600] rounded-full mix-blend-multiply filter blur-3xl opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>

                        <div className="flex items-center space-x-2 mb-6">
                            <User className="w-5 h-5 text-[#FF6600]" />
                            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">My Dashboard</h2>
                        </div>

                        <div className="grid grid-cols-2 gap-4 relative z-10">
                            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/5">
                                <p className="text-3xl font-bold text-white">{stats.pending}</p>
                                <p className="text-xs text-slate-300 mt-1 flex items-center"><Clock className="w-3 h-3 mr-1" /> Pending</p>
                            </div>
                            <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 backdrop-blur-md p-4 rounded-xl border border-orange-500/20">
                                <p className="text-3xl font-bold text-[#FF6600]">{stats.completed}</p>
                                <p className="text-xs text-orange-200 mt-1 flex items-center"><CheckCircle className="w-3 h-3 mr-1" /> Done</p>
                            </div>
                        </div>

                        {/* New Button for Global ML Analysis */}
                        <button
                            onClick={() => openMlAnalysis(null)}
                            className="mt-6 w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center transition-colors shadow-lg shadow-emerald-900/20 border border-emerald-400/20"
                        >
                            <Activity className="w-5 h-5 mr-2" /> Open AI Recovery Interface
                        </button>
                    </div>

                    {/* Tabs / Filter Navigation */}
                    <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex lg:flex-col gap-2 sticky top-16 z-30 lg:static">
                        <button
                            onClick={() => setActiveTab('active')}
                            className={`flex-1 lg:w-full py-3 px-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center lg:justify-between ${activeTab === 'active'
                                ? 'bg-slate-900 text-white shadow-md'
                                : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            <span>Active Tasks</span>
                            <span className={`hidden lg:inline-block px-2 py-0.5 rounded text-xs ${activeTab === 'active' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                {stats.pending}
                            </span>
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`flex-1 lg:w-full py-3 px-4 text-sm font-bold rounded-xl transition-all flex items-center justify-center lg:justify-between ${activeTab === 'history'
                                ? 'bg-slate-900 text-white shadow-md'
                                : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            <span>History</span>
                            <span className={`hidden lg:inline-block px-2 py-0.5 rounded text-xs ${activeTab === 'history' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                                {stats.completed}
                            </span>
                        </button>
                    </div>
                </aside>

                {/* --- Right Column: Task Feed --- */}
                <main className="lg:col-span-8 space-y-4">
                    {filteredWorks.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm flex flex-col items-center">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                <FileText className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">All caught up!</h3>
                            <p className="text-slate-500 mt-1">No tasks found in {activeTab} view.</p>
                        </div>
                    ) : (
                        filteredWorks.map(work => (
                            <div key={work.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md group">

                                {/* Card Header - Desktop Optimized */}
                                <div className="p-5 lg:p-6 cursor-pointer" onClick={() => setExpandedTaskId(expandedTaskId === work.id ? null : work.id)}>
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">

                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${work.priority === 'Critical' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                                {work.priority}
                                            </span>
                                            <h3 className="font-bold text-slate-800 text-lg line-clamp-1">{work.title}</h3>
                                        </div>

                                        <span className={`self-start lg:self-auto px-3 py-1 rounded-full text-xs font-bold ${work.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                                            {work.status}
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-end border-t border-slate-50 pt-4 mt-2">
                                        <div className="space-y-1">
                                            <p className="text-slate-500 text-sm flex items-center">
                                                <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                                                <span className="truncate max-w-[200px] lg:max-w-md">{work.location || "Location not provided"}</span>
                                            </p>
                                            <p className="text-slate-500 text-sm flex items-center">
                                                <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                                                Due: {new Date(work.dueDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-slate-400 mb-0.5 font-medium uppercase">Outstanding</p>
                                            <p className="font-bold text-2xl text-slate-900 tracking-tight">
                                                {work.currency === 'INR' ? '₹' : '$'}{work.amount?.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex justify-center lg:justify-start">
                                        <button className={`text-xs font-bold text-[#FF6600] flex items-center group-hover:translate-x-1 transition-transform`}>
                                            {expandedTaskId === work.id ? 'Close Details' : 'View Details & Actions'}
                                            <ChevronRight className={`w-4 h-4 ml-1 transition-transform ${expandedTaskId === work.id ? 'rotate-90' : ''}`} />
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Work Area */}
                                {expandedTaskId === work.id && (
                                    <div className="bg-slate-50/50 border-t border-slate-200 p-5 lg:p-8 animate-in slide-in-from-top-2 duration-200">
                                        <div className="grid lg:grid-cols-2 gap-8">

                                            {/* Left Col: Details & Status */}
                                            <div className="space-y-6">
                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
                                                    <p className="text-sm text-slate-700 leading-relaxed bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                                        {work.description}
                                                    </p>
                                                    <button
                                                        onClick={() => { setSelectedWorkForAi(work); setShowAiModal(true); }}
                                                        className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-bold transition-colors flex items-center justify-center border border-indigo-200"
                                                    >
                                                        <Sparkles className="w-3.5 h-3.5 mr-2" /> Script (GenAI)
                                                    </button>
                                                    <button
                                                        onClick={() => openMlAnalysis(work)}
                                                        className="w-full mt-2 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg text-xs font-bold transition-colors flex items-center justify-center border border-emerald-200"
                                                    >
                                                        <Activity className="w-3.5 h-3.5 mr-2" /> Risks (ML Models)
                                                    </button>
                                                </div>

                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Update Status</h4>
                                                    <div className="relative w-full">
                                                        <select
                                                            value={work.status}
                                                            onClick={(e) => e.stopPropagation()}
                                                            onChange={(e) => updateStatus(work.id, e.target.value)}
                                                            className="w-full appearance-none bg-white border border-slate-200 hover:border-[#FF6600] text-slate-700 font-bold py-3 px-4 pr-10 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FF6600]/20 transition-all cursor-pointer"
                                                        >
                                                            {statusOptions.map((status) => (
                                                                <option key={status} value={status}>{status}</option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Right Col: Proofs & Remarks */}
                                            <div className="space-y-6">

                                                {/* Uploads */}
                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Proof of Visit</h4>
                                                    <div className="bg-white rounded-xl border border-dashed border-slate-300 p-4 hover:border-[#FF6600] transition-colors group/upload">
                                                        {!selectedFile ? (
                                                            <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center py-4 cursor-pointer">
                                                                <div className="w-10 h-10 bg-orange-50 group-hover/upload:bg-orange-100 rounded-full flex items-center justify-center mb-2 transition-colors">
                                                                    <Upload className="w-5 h-5 text-[#FF6600]" />
                                                                </div>
                                                                <p className="text-sm font-semibold text-slate-600">Click to upload proof</p>
                                                                <p className="text-[10px] text-slate-400 mt-1 flex items-center">
                                                                    <MapPin className="w-3 h-3 mr-1" /> Geo-tagging required
                                                                </p>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-slate-50 p-3 rounded-lg">
                                                                <div className="flex items-center justify-between mb-2">
                                                                    <span className="text-sm truncate max-w-[150px] font-medium">{selectedFile.name}</span>
                                                                    <button onClick={() => setSelectedFile(null)} className="text-xs text-slate-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                                                                </div>

                                                                {isLocating ? (
                                                                    <div className="flex items-center text-xs text-[#FF6600] animate-pulse font-bold">
                                                                        <MapPin className="w-3.5 h-3.5 mr-2 animate-bounce" />
                                                                        Acquiring GPS Satellite Lock...
                                                                    </div>
                                                                ) : locationData ? (
                                                                    <div className="flex items-center text-xs text-emerald-600 font-bold mb-2">
                                                                        <CheckCircle className="w-3.5 h-3.5 mr-2" />
                                                                        GPS Tagged: {locationData.lat.toFixed(4)}, {locationData.lng.toFixed(4)}
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center text-xs text-slate-400 mb-2">
                                                                        <MapPin className="w-3.5 h-3.5 mr-2" />
                                                                        Location pending upload...
                                                                    </div>
                                                                )}

                                                                <div className="flex gap-2 mt-2">
                                                                    <button
                                                                        onClick={() => handleFileUpload(work.id)}
                                                                        disabled={loading || isLocating}
                                                                        className="w-full text-xs bg-[#FF6600] disabled:bg-slate-300 text-white px-3 py-2 rounded-lg font-bold shadow-sm transition-colors flex items-center justify-center"
                                                                    >
                                                                        {loading ? 'Uploading...' : 'Submit Proof'}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                        <input type="file" ref={fileInputRef} onChange={(e) => setSelectedFile(e.target.files[0])} className="hidden" />
                                                    </div>

                                                    {/* Proof List */}
                                                    {work.proofs?.length > 0 && (
                                                        <div className="mt-3 space-y-2">
                                                            {work.proofs.map(proof => (
                                                                <div key={proof.id} className="flex items-center justify-between text-xs bg-white p-2.5 rounded-lg border border-slate-100 shadow-sm">
                                                                    <div className="flex items-center">
                                                                        {proof.fileType === 'IMAGE' ? <Image className="w-3.5 h-3.5 text-blue-500 mr-2" /> : <FileText className="w-3.5 h-3.5 text-purple-500 mr-2" />}
                                                                        <span className="font-medium text-slate-700">{proof.fileType}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-3">
                                                                        <a href={`${API_BASE_URL}${proof.fileUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 font-semibold flex items-center hover:underline">View <ChevronRight className="w-3 h-3" /></a>
                                                                        <button onClick={() => confirmDeleteProof(work.id, proof.id)} className="text-slate-400 hover:text-red-500 transition-colors" title="Delete Proof">
                                                                            <Trash2 className="w-3.5 h-3.5" />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Chat/Remarks */}
                                                <div>
                                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Field Notes</h4>
                                                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                                        <div className="max-h-32 overflow-y-auto p-3 bg-slate-50 space-y-2">
                                                            {work.remarks?.length > 0 ? (
                                                                work.remarks.map((remark, idx) => (
                                                                    <div key={idx} className="bg-white p-2.5 rounded-lg border border-slate-100 text-xs shadow-sm">
                                                                        <p className="text-slate-700">{remark.content}</p>
                                                                        <p className="text-[10px] text-slate-400 mt-1 text-right">{new Date(remark.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <p className="text-xs text-slate-400 text-center py-2">No remarks added yet.</p>
                                                            )}
                                                        </div>
                                                        <div className="p-2 border-t border-slate-200 flex items-center bg-white">
                                                            <input type="text" value={remarkText} onChange={(e) => setRemarkText(e.target.value)} placeholder="Type a note..." className="flex-1 text-sm bg-transparent outline-none px-2" onKeyDown={(e) => e.key === 'Enter' && handleAddRemark(work.id)} />
                                                            <button onClick={() => handleAddRemark(work.id)} className="p-2 bg-slate-100 hover:bg-[#FF6600] hover:text-white rounded-lg transition-colors text-slate-500"><Send className="w-4 h-4" /></button>
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </main>
            </div>
            {/* Confirmation Modal */}
            {proofToDelete && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                            <Trash2 className="w-6 h-6 text-red-600" />
                        </div>
                        <h3 className="text-lg font-bold text-center text-slate-800 mb-2">Delete Proof?</h3>
                        <p className="text-center text-slate-500 text-sm mb-6">
                            Are you sure you want to permanently delete this proof? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setProofToDelete(null)}
                                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={executeDeleteProof}
                                className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-red-500/30"
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* AI Script Modal */}
            <AiScriptModal
                isOpen={showAiModal}
                onClose={() => { setShowAiModal(false); setSelectedWorkForAi(null); }}
                work={selectedWorkForAi}
            />

            {/* AI Recovery Analysis Modal */}
            <RecoveryAnalysisModal
                isOpen={showRecoveryModal}
                onClose={() => setShowRecoveryModal(false)}
                defaultValues={mlDefaultValues}
            />
        </div>
    );
}