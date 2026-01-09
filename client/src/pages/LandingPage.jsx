import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ShieldCheck,
    Lock,
    ArrowRight,
    UserCog,
    User,
    Zap,
    LayoutDashboard,
    CheckCircle2,
    MapPin,
    Mail,
    Copy,
    Check
} from 'lucide-react';

// Helper Component for Copy-Paste Logic
const CredentialRow = ({ label, value }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex items-center justify-between text-xs mb-1.5 last:mb-0">
            {/* Increased width to accommodate names */}
            <span className="text-slate-500 font-medium w-14 truncate" title={label}>{label}:</span>
            <div className="flex-1 flex items-center justify-between bg-white px-2 py-1 rounded border border-slate-200">
                <code className="text-slate-700 font-mono font-semibold truncate max-w-[120px]">{value}</code>
                <button
                    onClick={handleCopy}
                    className="ml-2 hover:bg-slate-100 p-1 rounded transition-colors group/btn shrink-0"
                    title="Copy to clipboard"
                >
                    {copied ? (
                        <Check size={12} className="text-emerald-500" />
                    ) : (
                        <Copy size={12} className="text-slate-400 group-hover/btn:text-[#4D148C]" />
                    )}
                </button>
            </div>
        </div>
    );
};

export default function LandingPage() {
    return (
        <div className="flex flex-col bg-white text-slate-900 font-sans relative overflow-x-hidden">

            {/* Background Decor */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                <div className="absolute left-0 top-0 -z-10 h-[500px] w-[500px] rounded-full bg-purple-500 opacity-10 blur-[120px]"></div>
                <div className="absolute right-0 bottom-0 -z-10 h-[500px] w-[500px] rounded-full bg-orange-400 opacity-10 blur-[120px]"></div>
            </div>

            {/* Navbar */}
            <nav className="sticky top-0 z-50 w-full border-b border-slate-200/60 bg-white/80 backdrop-blur-md h-16">
                <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-[#4D148C] to-purple-700 rounded-lg flex items-center justify-center text-white shadow-md">
                            <ShieldCheck size={18} strokeWidth={2.5} />
                        </div>
                        <div className="flex flex-col leading-none">
                            <span className="text-lg font-bold tracking-tight text-slate-900">RecoverX</span>
                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">Enterprise Platform</span>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-4 text-xs font-medium text-slate-600">
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 rounded-full border border-slate-200">
                            <Lock size={12} className="text-emerald-600" />
                            <span>Secure Connection</span>
                        </span>
                        <span className="opacity-50">|</span>
                        <span>v2.4 Live</span>
                    </div>
                </div>
            </nav>

            {/* Production warning when backend not configured */}
            {import.meta.env.PROD && !import.meta.env.VITE_API_BASE_URL && (
                <div className="bg-amber-50 border-t border-b border-amber-200 text-amber-800 px-6 py-3 text-sm text-center">
                    <strong>Warning:</strong> Backend API not configured. Set <code>VITE_API_BASE_URL</code> in Netlify site environment variables or deploy the backend to the same host so API calls will work.
                </div>
            )}

            {/* Main Split Layout - Full Height */}
            <main className="relative z-10 flex items-center min-h-[calc(100vh-64px)] w-full">
                <div className="max-w-7xl mx-auto px-6 w-full py-8 md:py-0">
                    <div className="grid lg:grid-cols-12 gap-12 items-center">

                        {/* LEFT: Text Content */}
                        <div className="lg:col-span-5 text-left space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-100 text-purple-700 text-xs font-semibold uppercase tracking-wider">
                                <Zap size={14} className="fill-purple-700" />
                                System Operational
                            </div>

                            <h1 className="text-4xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
                                Enterprise DCA <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4D148C] to-[#FF6600]">
                                    Command Hub
                                </span>
                            </h1>

                            <p className="text-base text-slate-500 font-medium leading-relaxed max-w-md">
                                Real-time assignment allocation and compliance auditing.
                                Select your portal to begin.
                            </p>

                            <div className="flex gap-4 text-sm font-medium pt-4">
                                <div className="flex items-center gap-2 text-slate-600">
                                    <CheckCircle2 size={16} className="text-[#4D148C]" />
                                    <span>ISO 27001</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-600">
                                    <CheckCircle2 size={16} className="text-[#4D148C]" />
                                    <span>Encrypted</span>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: Action Cards */}
                        <div className="lg:col-span-7 w-full">
                            <div className="grid md:grid-cols-2 gap-4">

                                {/* 1. ADMIN CARD */}
                                <div className="group relative bg-white rounded-2xl p-0.5 border border-slate-200 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-purple-900/10 transition-all duration-300 hover:-translate-y-1 md:col-span-1">
                                    <div className="h-full bg-slate-50/50 rounded-[14px] p-5 flex flex-col relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-[#4D148C]"></div>
                                        <UserCog className="absolute -right-4 -bottom-4 w-24 h-24 text-[#4D148C]/5 group-hover:text-[#4D148C]/10 transition-colors rotate-12" />

                                        <div className="w-10 h-10 bg-white shadow-sm border border-slate-100 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                            <LayoutDashboard className="w-5 h-5 text-[#4D148C]" />
                                        </div>

                                        <h2 className="text-lg font-bold text-slate-900 mb-1">Admin Portal</h2>
                                        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                                            Command center for allocation & oversight.
                                        </p>

                                        {/* CREDENTIALS BOX */}
                                        <div className="mt-auto mb-4 p-2 bg-slate-100/80 rounded border border-slate-200 backdrop-blur-sm relative z-10">
                                            <CredentialRow label="User" value="admin" />
                                            <CredentialRow label="Pass" value="password123" />
                                        </div>

                                        <Link to="/admin/login" className="relative inline-flex items-center justify-center w-full bg-[#4D148C] hover:bg-[#380e66] text-white font-semibold py-2.5 px-4 rounded-lg transition-all shadow-lg shadow-purple-900/20 text-sm">
                                            <span>Login</span> <ArrowRight className="w-3.5 h-3.5 ml-2" />
                                        </Link>
                                    </div>
                                </div>

                                {/* 2. MANAGER CARD (NEW) */}
                                <div className="group relative bg-white rounded-2xl p-0.5 border border-slate-200 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1 md:col-span-1">
                                    <div className="h-full bg-slate-50/50 rounded-[14px] p-5 flex flex-col relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600"></div>
                                        <UserCog className="absolute -right-4 -bottom-4 w-24 h-24 text-indigo-600/5 group-hover:text-indigo-600/10 transition-colors rotate-12" />

                                        <div className="w-10 h-10 bg-white shadow-sm border border-slate-100 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                            <ShieldCheck className="w-5 h-5 text-indigo-600" />
                                        </div>

                                        <h2 className="text-lg font-bold text-slate-900 mb-1">Manager Portal</h2>
                                        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                                            Regional operations & verification.
                                        </p>

                                        {/* CREDENTIALS BOX */}
                                        <div className="mt-auto mb-4 p-2 bg-slate-100/80 rounded border border-slate-200 backdrop-blur-sm relative z-10">
                                            <CredentialRow label="User" value="manager_steve" />
                                            <CredentialRow label="Pass" value="password123" />
                                        </div>

                                        <Link to="/manager/login" className="relative inline-flex items-center justify-center w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-all shadow-lg shadow-indigo-500/20 text-sm">
                                            <span>Login</span> <ArrowRight className="w-3.5 h-3.5 ml-2" />
                                        </Link>
                                    </div>
                                </div>

                                {/* 3. DCA AGENT CARD */}
                                <div className="group relative bg-white rounded-2xl p-0.5 border border-slate-200 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-orange-500/10 transition-all duration-300 hover:-translate-y-1 md:col-span-2">
                                    <div className="h-full bg-slate-50/50 rounded-[14px] p-5 flex flex-col md:flex-row relative overflow-hidden items-center gap-6">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-[#FF6600]"></div>
                                        <User className="absolute -right-4 -bottom-4 w-32 h-32 text-[#FF6600]/5 group-hover:text-[#FF6600]/10 transition-colors rotate-12" />

                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="w-10 h-10 bg-white shadow-sm border border-slate-100 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                                    <User className="w-5 h-5 text-[#FF6600]" />
                                                </div>
                                                <h2 className="text-xl font-bold text-slate-900">Field Agent Portal</h2>
                                            </div>
                                            <p className="text-sm text-slate-500 mb-0 leading-relaxed max-w-sm">
                                                Task execution dashboard. Upload proofs, check assignments, and update case status from the field.
                                            </p>
                                        </div>

                                        <div className="w-full md:w-auto flex flex-col gap-3 min-w-[200px]">
                                            {/* CREDENTIALS BOX */}
                                            <div className="p-2 bg-slate-100/80 rounded border border-slate-200 backdrop-blur-sm relative z-10">
                                                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pick an Agent</div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <CredentialRow label="Riyan" value="agent_riyan" />
                                                    <CredentialRow label="Kriti" value="agent_kriti" />
                                                </div>
                                            </div>

                                            <Link to="/dca/login" className="relative inline-flex items-center justify-center w-full bg-[#FF6600] hover:bg-[#e65c00] text-white font-semibold py-2.5 px-4 rounded-lg transition-all shadow-lg shadow-orange-500/20 text-sm">
                                                <span>Login as Agent</span> <ArrowRight className="w-3.5 h-3.5 ml-2" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 bg-[#0F172A] text-slate-300 py-12 border-t border-slate-800">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-12 gap-12">

                        {/* Column 1: Info */}
                        <div className="md:col-span-4 space-y-6">
                            <div className="flex items-center gap-2 text-white">
                                <ShieldCheck className="w-6 h-6" />
                                <span className="text-xl font-bold tracking-tight">RecoverX</span>
                            </div>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                Premier internal operations platform. Managing distributed logistics with bank-grade security and real-time governance.
                            </p>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm">
                                    <MapPin className="w-4 h-4 text-[#FF6600]" />
                                    <span>IIT Madras, Chennai, TN</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <Mail className="w-4 h-4 text-[#FF6600]" />
                                    <span>ops-center@recoverx.internal</span>
                                </div>
                            </div>
                        </div>

                        {/* Column 2: Links */}
                        <div className="md:col-span-3">
                            <h3 className="text-white font-semibold mb-6">Quick Access</h3>
                            <ul className="space-y-3 text-sm">
                                <li><a href="#" className="hover:text-white transition-colors">Compliance Policy</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">System Status</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Report Incident</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Developer API</a></li>
                            </ul>
                        </div>

                        {/* Column 3: MAP */}
                        <div className="md:col-span-5">
                            <h3 className="text-white font-semibold mb-4">Operations HQ</h3>
                            <div className="w-full h-48 rounded-xl overflow-hidden border border-slate-700 shadow-2xl relative bg-slate-800 group">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.003612503939!2d80.23098387508934!3d12.971598787346162!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a525d8a0d45389f%3A0xc3b44b81c2b535d4!2sIndian%20Institute%20of%20Technology%20Madras!5e0!3m2!1sen!2sin!4v1703248800000!5m2!1sen!2sin"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen=""
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    className="filter grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
                                ></iframe>
                                <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur text-xs px-2 py-1 rounded text-white pointer-events-none">
                                    IIT Madras Campus
                                </div>
                            </div>
                        </div>

                    </div>

                    <div className="mt-12 pt-8 border-t border-slate-800 text-center md:text-left flex flex-col md:flex-row justify-between items-center text-xs text-slate-500">
                        <p>© 2026 RecoverX Logistics. Internal System.</p>
                        <p>Authorized Personnel Only.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}