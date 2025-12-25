import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, Calculator, Shapes, Play } from 'lucide-react';
import { clsx } from 'clsx';
import { AnalyticsView } from '../components/AnalyticsView';
import { PreparationGuide } from '../components/PreparationGuide';

const BATTERIES = [
    {
        id: 'verbal',
        title: 'Verbal Battery',
        icon: BookOpen,
        color: 'bg-emerald-50 text-emerald-600',
        questionCount: 39,
        subtests: [
            { id: 'verbal_analogies', title: 'Verbal Analogies' },
            { id: 'sentence_completion', title: 'Sentence Completion' },
            { id: 'verbal_classification', title: 'Verbal Classification' }
        ]
    },
    {
        id: 'quantitative',
        title: 'Quantitative Battery',
        icon: Calculator,
        color: 'bg-blue-50 text-blue-600',
        questionCount: 7,
        subtests: [
            { id: 'number_analogies', title: 'Number Analogies' },
            { id: 'number_puzzles', title: 'Number Puzzles' },
            { id: 'number_series', title: 'Number Series' }
        ]
    },
    {
        id: 'nonverbal',
        title: 'Nonverbal Battery',
        icon: Shapes,
        color: 'bg-violet-50 text-violet-600',
        questionCount: 6,
        subtests: [
            { id: 'figure_matrices', title: 'Figure Matrices' },
            { id: 'paper_folding', title: 'Paper Folding' },
            { id: 'figure_classification', title: 'Figure Classification' }
        ]
    }
];

export const Dashboard = () => {
    const { activeProfile } = useAuth();
    const navigate = useNavigate();

    return (
        <div className="space-y-8">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">
                        Welcome, {activeProfile?.displayName || 'Student'}!
                    </h1>
                    <p className="text-slate-500 mt-1">Ready to exercise your brain today?</p>
                </div>
            </header>

            {/* Preparation Guide */}
            <PreparationGuide />

            {/* Analytics Section */}
            <AnalyticsView />

            {/* Simulation Batteries */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Direct Practice</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {BATTERIES.map((battery) => (
                        <div key={battery.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                            <div className="p-6 flex-1">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={clsx("p-2 rounded-lg", battery.color.replace('text-', 'bg-').replace('50', '100').replace('600', '100'))}>
                                        <battery.icon className={clsx("w-6 h-6", battery.color.split(' ')[1])} />
                                    </div>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                        Simulation
                                    </span>
                                </div>

                                <h3 className="text-xl font-bold text-slate-900 mb-2">{battery.title}</h3>

                                <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                                    <span>30 min</span>
                                    <span>•</span>
                                    <span>{battery.questionCount} Questions</span>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-slate-500">Latest score:</span>
                                        <span className="font-medium text-slate-900">--</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                                        <div className="bg-slate-200 h-1.5 rounded-full" style={{ width: '0%' }}></div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 border-t border-slate-100 bg-slate-50">
                                <button
                                    className="w-full py-2.5 px-4 bg-white border border-indigo-600 text-indigo-600 font-medium rounded-lg hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                                    onClick={() => navigate(`/simulation/${battery.id}/intro`)}
                                >
                                    <Play className="w-4 h-4" />
                                    Start Practice
                                </button>
                            </div>

                            {/* Individual Subtests Dropdown (Optional or separate section) */}
                            <div className="border-t border-slate-100">
                                <details className="group">
                                    <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 text-sm font-medium text-slate-600">
                                        <span>View Subtests</span>
                                        <Play className="w-3 h-3 group-open:rotate-90 transition-transform" />
                                    </summary>
                                    <div className="px-4 pb-4 space-y-1">
                                        {battery.subtests.map((subtest) => (
                                            <Link
                                                key={subtest.id}
                                                to={`/test/${subtest.id}`}
                                                className="block px-3 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                                            >
                                                {subtest.title}
                                            </Link>
                                        ))}
                                    </div>
                                </details>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
