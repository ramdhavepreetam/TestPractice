import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { testService } from '../services/testService';
import type { ActiveTestSession } from '../services/testService';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar
} from 'recharts';
import { Loader2, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const AnalyticsView = () => {
    const { activeProfile } = useAuth();
    const [history, setHistory] = useState<ActiveTestSession[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!activeProfile) return;
        const loadHistory = async () => {
            try {
                const data = await testService.getUserTestHistory(activeProfile.uid);
                setHistory(data);
            } catch (err) {
                console.error("Failed to load history", err);
            } finally {
                setLoading(false);
            }
        };
        loadHistory();
    }, [activeProfile]);

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>;

    if (history.length === 0) {
        return (
            <div className="text-center p-12 bg-white rounded-xl shadow-sm border border-slate-200">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">No Checkpoints Yet</h3>
                <p className="text-slate-500 mt-2">Complete a test to verify your analytics.</p>
            </div>
        );
    }

    // Process Data
    const totalTests = history.length;
    const avgScore = Math.round(
        history.reduce((acc, curr) => acc + (curr.score / curr.totalQuestions) * 100, 0) / totalTests
    );

    // Progress Data (Chronological)
    const progressData = [...history]
        .sort((a, b) => a.startedAt - b.startedAt)
        .map(session => ({
            date: new Date(session.completedAt || 0).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            score: Math.round((session.score / session.totalQuestions) * 100),
            subtest: session.subtestId
        }));

    // Weakness Identification (Group by Subtest)
    const subtestStats: Record<string, { total: number; count: number }> = {};
    history.forEach(session => {
        const subtest = session.subtestId || 'Unknown';
        if (!subtestStats[subtest]) subtestStats[subtest] = { total: 0, count: 0 };
        subtestStats[subtest].total += (session.score / session.totalQuestions) * 100;
        subtestStats[subtest].count += 1;
    });

    const weaknessData = Object.entries(subtestStats).map(([subtest, stats]) => ({
        name: subtest.replace(/_/g, ' '),
        avg: Math.round(stats.total / stats.count),
        count: stats.count
    })).sort((a, b) => a.avg - b.avg); // Lowest first

    const weakestSubject = weaknessData[0];

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-50 rounded-lg">
                            <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Tests Completed</p>
                            <p className="text-2xl font-bold text-slate-900">{totalTests}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-50 rounded-lg">
                            <TrendingUp className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Average Score</p>
                            <p className="text-2xl font-bold text-slate-900">{avgScore}%</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-50 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-amber-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Focus Area</p>
                            <p className="text-lg font-bold text-slate-900 capitalize truncate w-full">
                                {weakestSubject?.name || 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Progress Chart */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-6">Performance Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={progressData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Line
                                    type="monotone"
                                    dataKey="score"
                                    stroke="#4f46e5"
                                    strokeWidth={2}
                                    dot={{ fill: '#4f46e5', r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Weakness Identification */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-6">Subject Breakdown</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weaknessData} layout="vertical" margin={{ left: 40 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                                <XAxis type="number" domain={[0, 100]} hide />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    width={100}
                                    tick={{ fontSize: 11, width: 100 }}
                                />
                                <Tooltip cursor={{ fill: 'transparent' }} />
                                <Bar
                                    dataKey="avg"
                                    fill="#8b5cf6"
                                    radius={[0, 4, 4, 0]}
                                    barSize={20}
                                    label={{ position: 'right', fill: '#64748b', fontSize: 12 }}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};
