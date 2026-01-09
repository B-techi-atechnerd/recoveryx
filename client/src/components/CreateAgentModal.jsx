import React, { useState } from 'react';
import { X, User, Lock, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../constants';

export default function CreateAgentModal({ isOpen, onClose, onAgentCreated }) {
    const { token, user: adminUser } = useAuth();
    const [formData, setFormData] = useState({
        username: '',
        name: '',
        password: 'password123',
        role: 'DCA'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Auto-generate username
    React.useEffect(() => {
        if (formData.name) {
            const firstName = formData.name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
            setFormData(prev => ({
                ...prev,
                username: `agent_${firstName}`
            }));
        }
    }, [formData.name]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${API_URL}/auth/register?adminId=${adminUser.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to register agent');
            }

            const newAgent = await res.json();
            onAgentCreated(newAgent);
            onClose();
            setFormData({ username: '', name: '', password: '', role: 'DCA' });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex justify-between items-center text-white">
                    <div>
                        <h3 className="font-bold text-xl">Register New Agent</h3>
                        <p className="text-white/70 text-sm">Add a new DCA field agent to the system</p>
                    </div>
                    <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-sm flex items-center">
                            <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center">
                                <User className="w-4 h-4 mr-2 text-slate-400" /> Full Name
                            </label>
                            <input
                                required
                                type="text"
                                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-slate-50"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. John Doe"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center">
                                <Shield className="w-4 h-4 mr-2 text-slate-400" /> Username
                            </label>
                            <input
                                required
                                type="text"
                                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-slate-50"
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                placeholder="e.g. jdoe_agent"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center">
                                <Lock className="w-4 h-4 mr-2 text-slate-400" /> Password
                            </label>
                            <input
                                required
                                type="password"
                                className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all bg-slate-50"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex flex-col space-y-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creating Account...' : 'Create Agent Account'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full py-3 text-slate-500 font-medium hover:bg-slate-50 rounded-xl transition-all"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
