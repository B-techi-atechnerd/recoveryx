import React, { useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { TrendingUp, PieChart as PieIcon, Users } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function AnalyticsSection({ works }) {

    // 1. Status Distribution Data
    const statusData = useMemo(() => {
        const counts = {};
        works.forEach(w => {
            counts[w.status] = (counts[w.status] || 0) + 1;
        });
        return Object.keys(counts).map((key, index) => ({
            name: key,
            value: counts[key],
            color: COLORS[index % COLORS.length]
        }));
    }, [works]);

    // 2. Trend Data (Mocking dates based on CreatedAt for simulation if needed, or real data)
    const trendData = useMemo(() => {
        // Group by Date (Last 7 days)
        const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        return last7Days.map(date => {
            return {
                date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                assigned: works.filter(w => w.createdAt.startsWith(date)).length,
                resolved: works.filter(w => w.status === 'Completed' && w.updatedAt.startsWith(date)).length
            };
        });
    }, [works]);

    // 3. Agent Performance Data
    const agentData = useMemo(() => {
        const agents = {};
        works.forEach(w => {
            const agentName = w.assignedTo?.name || 'Unassigned';
            if (!agents[agentName]) agents[agentName] = { name: agentName, active: 0, completed: 0 };
            if (w.status === 'Completed') agents[agentName].completed++;
            else agents[agentName].active++;
        });
        return Object.values(agents);
    }, [works]);

    if (works.length === 0) return null;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Status Distribution */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-700 flex items-center">
                        <PieIcon className="w-5 h-5 mr-2 text-indigo-500" />
                        Case Distribution
                    </h3>
                </div>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Performance Trend */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-700 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-emerald-500" />
                        7-Day Performance
                    </h3>
                </div>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id="colorAssigned" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                            <YAxis hide />
                            <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f0f0f0" />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                            <Area type="monotone" dataKey="assigned" stroke="#8884d8" fillOpacity={1} fill="url(#colorAssigned)" name="New Cases" />
                            <Area type="monotone" dataKey="resolved" stroke="#82ca9d" fillOpacity={1} fill="url(#colorResolved)" name="Resolved" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Agent Workload */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-700 flex items-center">
                        <Users className="w-5 h-5 mr-2 text-orange-500" />
                        Agent Workload
                    </h3>
                </div>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={agentData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                            <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                            <Bar dataKey="active" stackId="a" fill="#FFBB28" radius={[0, 4, 4, 0]} barSize={20} name="Active" />
                            <Bar dataKey="completed" stackId="a" fill="#00C49F" radius={[0, 4, 4, 0]} barSize={20} name="Closed" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
