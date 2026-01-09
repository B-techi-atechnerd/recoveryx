import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertTriangle, ChevronDown, Check, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../constants';

export default function CreateWorkModal({ isOpen, onClose, onWorkCreated, initialData }) {
    const { token, user } = useAuth();
    const [dcas, setDcas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        caseId: '',
        priority: 'Medium',
        dueDate: '',
        assignedToId: '',
        amount: '',
        currency: 'INR'
    });

    useEffect(() => {
        if (isOpen) {
            fetchDcas();
            if (initialData) {
                // Pre-fill form for editing
                setFormData({
                    title: initialData.title || '',
                    description: initialData.description || '',
                    caseId: initialData.caseId || '',
                    priority: initialData.priority || 'Medium',
                    dueDate: initialData.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '',
                    assignedToId: initialData.assignedToId || '',
                    amount: initialData.amount || '',
                    currency: initialData.currency || 'INR'
                });
            } else {
                // Reset for new creation
                setFormData({
                    title: '',
                    description: '',
                    caseId: '',
                    priority: 'Medium',
                    dueDate: '',
                    assignedToId: '', // Will default after fetch
                    amount: '',
                    currency: 'INR'
                });
            }
        }
    }, [isOpen, initialData]);

    const fetchDcas = async () => {
        try {
            const res = await fetch(`${API_URL}/works/users/dca`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setDcas(data);
            // Only set default DCA if creating new and none selected yet
            if (data.length > 0 && !initialData && !formData.assignedToId) {
                setFormData(prev => ({ ...prev, assignedToId: data[0].id }));
            }
        } catch (err) {
            console.error("Failed to fetch DCAs", err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const url = initialData
            ? `${API_URL}/works/${initialData.id}`
            : `${API_URL}/works`;

        const method = initialData ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ ...formData, userId: user.id })
            });

            if (!res.ok) throw new Error(`Failed to ${initialData ? 'update' : 'create'} work`);

            const savedWork = await res.json();
            onWorkCreated(savedWork);
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-800">{initialData ? 'Edit Work Assignment' : 'Create New Assignment'}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    {error && (
                        <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center">
                            <AlertTriangle className="w-4 h-4 mr-2" />
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Case Title <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#FF6600] focus:ring-4 focus:ring-[#FF6600]/10 outline-none transition-all font-semibold text-slate-800 placeholder:font-normal"
                                    placeholder="e.g. Vehicle Loan Recovery - Delhi"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Case ID <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    name="caseId"
                                    required
                                    value={formData.caseId}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#FF6600] focus:ring-4 focus:ring-[#FF6600]/10 outline-none transition-all font-mono text-slate-600"
                                    placeholder="e.g. CL-2024-001"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Assign To Agent <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <select
                                        name="assignedToId"
                                        required
                                        value={formData.assignedToId}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#FF6600] focus:ring-4 focus:ring-[#FF6600]/10 outline-none transition-all appearance-none bg-white text-slate-700 font-medium"
                                    >
                                        <option value="" disabled>Select a DCA Agent</option>
                                        {dcas.map(dca => (
                                            <option key={dca.id} value={dca.id}>{dca.name} ({dca.username})</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <ChevronDown className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Priority Level</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {['Low', 'Medium', 'High', 'Critical'].map(p => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, priority: p }))}
                                            className={`py-2 rounded-lg text-xs font-bold transition-all border ${formData.priority === p
                                                    ? p === 'Critical' ? 'bg-red-500 text-white border-red-500 shadow-md shadow-red-200'
                                                        : 'bg-slate-800 text-white border-slate-800 shadow-md'
                                                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Due Date <span className="text-red-500">*</span></label>
                                <input
                                    type="date"
                                    name="dueDate"
                                    required
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#FF6600] focus:ring-4 focus:ring-[#FF6600]/10 outline-none transition-all text-slate-700 font-medium"
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="col-span-1">
                                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Currency</label>
                                    <div className="relative">
                                        <select
                                            name="currency"
                                            value={formData.currency}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#FF6600] focus:ring-4 focus:ring-[#FF6600]/10 outline-none transition-all appearance-none bg-white text-slate-700 font-bold text-center"
                                        >
                                            {['INR', 'USD', 'EUR', 'GBP', 'AED'].map(c => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Amount</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            name="amount"
                                            value={formData.amount}
                                            onChange={handleChange}
                                            step="0.01"
                                            className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#FF6600] focus:ring-4 focus:ring-[#FF6600]/10 outline-none transition-all font-mono font-medium text-slate-700"
                                            placeholder="0.00"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                                            <DollarSign className="w-4 h-4" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Description</label>
                        <textarea
                            name="description"
                            required
                            value={formData.description}
                            onChange={handleChange}
                            rows="3"
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#FF6600] focus:ring-4 focus:ring-[#FF6600]/10 outline-none transition-all resize-none text-slate-700 text-sm leading-relaxed"
                            placeholder="Enter detailed case description and instructions..."
                        ></textarea>
                    </div>

                    <div className="mt-8 flex justify-end items-center gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-2.5 rounded-xl font-bold text-white bg-[#FF6600] hover:bg-[#e65c00] shadow-xl shadow-orange-500/20 active:scale-95 transition-all flex items-center"
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                                    Saving...
                                </>
                            ) : (
                                initialData ? 'Update Assignment' : 'Create Assignment'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
