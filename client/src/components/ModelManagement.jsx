import React, { useState } from 'react';
import { Upload, FileCode, CheckCircle, AlertTriangle, Cpu, Server } from 'lucide-react';
import { API_URL } from '../constants';

export default function ModelManagement() {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState(null);
    const [activeModel, setActiveModel] = useState({ name: 'recoverx-v1-ensemble.pkl', type: 'Legacy' });

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            const ext = selectedFile.name.split('.').pop().toLowerCase();
            if (ext !== 'pkl' && ext !== 'h5') {
                setMessage({ type: 'error', text: 'Invalid file type. Please upload .pkl or .h5 only.' });
                setFile(null);
                return;
            }
            setFile(selectedFile);
            setMessage(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('modelFile', file);

        try {
            const res = await fetch(`${API_URL}/ml/upload`, {
                method: 'POST',
                body: formData, // No headers needed, browser sets multipart/form-data
            });

            const data = await res.json();

            if (res.ok) {
                setMessage({ type: 'success', text: `Model ${data.originalname} uploaded successfully!` });
                setActiveModel({ name: data.originalname, type: data.originalname.endsWith('.h5') ? 'Deep Learning (H5)' : 'Machine Learning (PKL)' });
                setFile(null);
            } else {
                throw new Error(data.message || 'Upload failed');
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: err.message });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-8 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 flex items-center">
                        <Cpu className="w-5 h-5 mr-2 text-indigo-600" />
                        ML Model Configuration
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">Manage predictive recovery models (Pickle & HDF5)</p>
                </div>
                <div className="flex items-center space-x-2 text-xs font-medium bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200">
                    <Server className="w-3 h-3 mr-1.5" />
                    Active: {activeModel.name}
                </div>
            </div>

            <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    {/* Upload Section */}
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-indigo-400 transition-colors bg-slate-50/30">
                        <input
                            type="file"
                            accept=".pkl,.h5"
                            onChange={handleFileChange}
                            className="hidden"
                            id="model-upload"
                        />
                        <label htmlFor="model-upload" className="cursor-pointer flex flex-col items-center">
                            <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center mb-4 shadow-sm">
                                <Upload className="w-8 h-8" />
                            </div>
                            <span className="text-slate-700 font-bold text-lg mb-1">
                                {file ? file.name : 'Upload Model File'}
                            </span>
                            <span className="text-slate-400 text-sm mb-4">
                                Supports .pkl (Scikit-learn) and .h5 (Keras/TensorFlow)
                            </span>
                            <span className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">
                                {file ? 'Change File' : 'Select File'}
                            </span>
                        </label>
                    </div>

                    {/* Status & Action */}
                    <div className="space-y-6">
                        <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center">
                                <FileCode className="w-4 h-4 mr-2" /> Model Requirements
                            </h4>
                            <ul className="space-y-2 text-xs text-slate-500">
                                <li className="flex items-start">
                                    <span className="mr-2">•</span>
                                    Must include `predict_proba` method for recovery scoring.
                                </li>
                                <li className="flex items-start">
                                    <span className="mr-2">•</span>
                                    Input features must match current schema (v2.1).
                                </li>
                                <li className="flex items-start">
                                    <span className="mr-2">•</span>
                                    Max file size: 100MB.
                                </li>
                            </ul>
                        </div>

                        {message && (
                            <div className={`p-4 rounded-lg flex items-center ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                {message.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3" /> : <AlertTriangle className="w-5 h-5 mr-3" />}
                                <span className="text-sm font-medium">{message.text}</span>
                            </div>
                        )}

                        <button
                            onClick={handleUpload}
                            disabled={!file || uploading}
                            className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all ${!file || uploading ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-[#FF6600] hover:bg-[#e65c00] shadow-orange-200'}`}
                        >
                            {uploading ? 'Uploading & Verifying...' : 'Deploy Model'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
