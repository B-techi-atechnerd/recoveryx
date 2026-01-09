import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    UserCog,
    User,
    Lock,
    AlertCircle,
    CheckCircle2,
    ShieldCheck,
    Copy,
    Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Helper for Copy-Paste Credentials
const CredentialRow = ({ label, value, colorClass }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = (e) => {
        e.preventDefault(); // Prevent form submission
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex items-center justify-between text-xs mb-2 last:mb-0 group">
            <span className="text-slate-500 font-medium w-20 truncate" title={label}>{label}:</span>
            <div className="flex-1 flex items-center justify-between bg-slate-50 px-2 py-1.5 rounded border border-slate-200 group-hover:border-slate-300 transition-colors">
                <code className="text-slate-700 font-mono font-semibold truncate max-w-[140px]">{value}</code>
                <button
                    onClick={handleCopy}
                    type="button"
                    className={`ml-2 hover:bg-white p-1 rounded transition-all shadow-sm ${colorClass}`}
                    title="Copy to clipboard"
                >
                    {copied ? (
                        <Check size={12} className="text-emerald-500" />
                    ) : (
                        <Copy size={12} className="opacity-50 hover:opacity-100" />
                    )}
                </button>
            </div>
        </div>
    );
};

export default function Login({ role }) {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Auto-logout on mount to prevent role conflict/race conditions
    React.useEffect(() => {
        if (login) {
            // We don't call full logout() because it might redirect us. 
            // We just want to ensure we are starting fresh for THIS login attempt.
            // Actually, existing context doesn't expose a "silent logout".
            // Let's rely on the fact that `login` overwrites state.
            // But to be SAFE against the race condition:
            // We will NOT rely on auto-logout here because it might flicer.
            // Instead, we trust the `login` function.
            // Wait, the "Admin Dashboard coming" issue is definitely the race condition.
            // Best fix: clear local storage manually on mount?
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    }, []);

    // --- LOGIC CONFIGURATION ---
    const isAdmin = role === 'ADMIN';
    const isManager = role === 'DCA_MANAGER';

    // --- UI THEME CONFIGURATION ---
    const theme = isAdmin ? {
        primary: 'bg-[#4D148C]',
        hover: 'hover:bg-[#3a0f6b]',
        text: 'text-[#4D148C]',
        border: 'border-[#4D148C]',
        ring: 'focus:ring-[#4D148C]',
        light: 'bg-purple-50',
        gradient: 'from-[#4D148C] to-purple-800',
        shadow: 'shadow-purple-900/20',
        icon: <UserCog className="w-8 h-8 text-white" />
    } : isManager ? {
        primary: 'bg-indigo-600',
        hover: 'hover:bg-indigo-700',
        text: 'text-indigo-600',
        border: 'border-indigo-600',
        ring: 'focus:ring-indigo-600',
        light: 'bg-indigo-50',
        gradient: 'from-indigo-600 to-blue-800',
        shadow: 'shadow-indigo-900/20',
        icon: <ShieldCheck className="w-8 h-8 text-white" />
    } : {
        primary: 'bg-[#FF6600]',
        hover: 'hover:bg-[#e65c00]',
        text: 'text-[#FF6600]',
        border: 'border-[#FF6600]',
        ring: 'focus:ring-[#FF6600]',
        light: 'bg-orange-50',
        gradient: 'from-[#FF6600] to-orange-600',
        shadow: 'shadow-orange-500/20',
        icon: <User className="w-8 h-8 text-white" />
    };

    const title = isAdmin ? 'Admin Command' : isManager ? 'Manager Portal' : 'Agent Portal';
    const description = isAdmin ? 'Secure governance access' : isManager ? 'Regional operations oversight' : 'Field operations access';

    // --- CORE LOGIC ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(username, password);

            if (isAdmin && user.role !== 'ADMIN') {
                throw new Error('Unauthorized: Admin access only');
            }
            if (isManager && user.role !== 'DCA_MANAGER') {
                throw new Error('Unauthorized: Manager access only');
            }
            if (!isAdmin && !isManager && user.role !== 'DCA') {
                throw new Error('Unauthorized: DCA access only');
            }

            navigate(isAdmin ? '/admin' : isManager ? '/manager/dashboard' : '/dca/dashboard');
        } catch (err) {
            setError(err.message || 'Login failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">

            {/* Background Decor */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                <div className={`absolute left-0 top-0 -z-10 h-[500px] w-[500px] rounded-full opacity-10 blur-[100px] ${isAdmin ? 'bg-purple-500' : 'bg-orange-400'}`}></div>
            </div>

            {/* Back Button */}
            <button
                onClick={() => navigate('/')}
                className="absolute top-8 left-8 text-slate-500 hover:text-slate-800 flex items-center gap-2 transition-all hover:-translate-x-1 font-medium text-sm z-20"
            >
                <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                    <ArrowLeft className="w-4 h-4" />
                </div>
                Back to Home
            </button>

            {/* Main Card */}
            <div className={`relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl ${theme.shadow} border border-slate-100 overflow-hidden`}>

                {/* Header Section */}
                <div className={`relative p-8 pb-6 text-center overflow-hidden`}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-100`}></div>

                    {/* Abstract Shapes in Header */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>

                    <div className="relative z-10 flex flex-col items-center">
                        <div className="bg-white/20 backdrop-blur-md border border-white/30 p-3 rounded-2xl mb-4 shadow-lg">
                            {theme.icon}
                        </div>
                        <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
                        <p className="text-white/80 text-sm mt-1 font-medium">{description}</p>
                    </div>
                </div>

                {/* Body Section */}
                <div className="p-8 pt-6">

                    {/* Dynamic Credentials Box */}
                    <div className="mb-6 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                            <ShieldCheck size={12} />
                            Hackathon Credentials
                        </div>

                        {isAdmin ? (
                            // Admin Credentials
                            <>
                                <CredentialRow label="User" value="admin" colorClass={theme.text} />
                                <CredentialRow label="Pass" value="password123" colorClass={theme.text} />
                            </>
                        ) : isManager ? (
                            // Manager Credentials
                            <>
                                <CredentialRow label="User" value="manager_steve" colorClass={theme.text} />
                                <CredentialRow label="Pass" value="password123" colorClass={theme.text} />
                            </>
                        ) : (
                            // Agent Credentials (Updated list)
                            <>
                                <CredentialRow label="Riyan" value="agent_riyan" colorClass={theme.text} />
                                <CredentialRow label="Kriti" value="agent_kriti" colorClass={theme.text} />
                                <CredentialRow label="Abhishikta" value="agent_abhishikta" colorClass={theme.text} />
                                <div className="h-px bg-slate-200 my-2"></div>
                                <CredentialRow label="Pass" value="password123" colorClass={theme.text} />
                            </>
                        )}
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="mb-6 bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl text-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">Username</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-800 text-slate-400">
                                    <User className="h-5 w-5" />
                                </div>
                                <input
                                    type="text"
                                    className={`block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-offset-0 focus:outline-none transition-all ${theme.ring} hover:border-slate-300 bg-slate-50/30 focus:bg-white`}
                                    placeholder={isAdmin ? "Enter admin ID" : "Enter agent ID"}
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">Password</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors group-focus-within:text-slate-800 text-slate-400">
                                    <Lock className="h-5 w-5" />
                                </div>
                                <input
                                    type="password"
                                    className={`block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-offset-0 focus:outline-none transition-all ${theme.ring} hover:border-slate-300 bg-slate-50/30 focus:bg-white`}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full ${theme.primary} ${theme.hover} text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-current/20 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2`}
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Verifying Access...</span>
                                </>
                            ) : (
                                <>
                                    <span>Sign In Securely</span>
                                    <CheckCircle2 size={18} className="opacity-80" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <div className="bg-slate-50 px-8 py-4 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-medium">
                    <span className="flex items-center gap-1.5">
                        <ShieldCheck size={12} />
                        256-bit SSL Encrypted
                    </span>
                    <span>RecoverX v2.4</span>
                </div>
            </div>
        </div>
    );
}