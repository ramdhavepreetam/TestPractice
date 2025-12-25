import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, BookOpen, AlertCircle, Play } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { testService } from '../services/testService';

// We'll import the data directly for metadata
// In a real app, this might come from an API
import questionsData from '../data/level11/questions.json';

export const BatteryIntro = () => {
    const { batteryId } = useParams<{ batteryId: string }>();
    const navigate = useNavigate();
    const { activeProfile } = useAuth();
    const [hasHistory, setHasHistory] = useState(false);
    const [loading, setLoading] = useState(true);

    const battery = questionsData.batteries.find(b => b.id === batteryId);

    useEffect(() => {
        const checkHistory = async () => {
            if (!activeProfile || !batteryId) return;
            // Simplified check: if they have ANY history in this battery's subtests
            // Ideally we'd check for a "battery completion" record
            const history = await testService.getUserTestHistory(activeProfile.uid);

            // value-based check: valid if we find sessions for this battery
            // For now, we'll just check if they've done the FIRST subtest of this battery
            const firstSubtestId = battery?.sections[0]?.name.toLowerCase().replace(/ /g, '_');
            const hasTaken = history.some(s => s.subtestId === firstSubtestId && s.status === 'completed');

            setHasHistory(hasTaken);
            setLoading(false);
        };

        checkHistory();
    }, [activeProfile, batteryId, battery]);

    if (!battery) {
        return <div className="p-8 text-center">Battery not found</div>;
    }

    const totalQuestions = battery.sections.reduce((acc, sec) => acc + sec.questions.length, 0);
    // Parse "XX minutes" or default to 10, then sum up
    const totalTime = battery.sections.reduce((acc, sec) => {
        const match = sec.time_limit?.match(/(\d+)/);
        return acc + (match ? parseInt(match[1], 10) : 10);
    }, 0);

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center text-rose-500 font-medium mb-8 hover:text-rose-600 transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
            </button>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row">

                {/* Left Content */}
                <div className="p-8 md:p-12 md:w-2/3">
                    <h1 className="text-3xl font-bold text-slate-900 mb-6">
                        {questionsData.exam_info.level} {battery.name}
                    </h1>

                    <div className="prose prose-slate text-slate-600 space-y-4 mb-8">
                        <p>
                            You are about to begin a full-length practice <strong>{battery.name}</strong>.
                            The {battery.name} is broken into three subtests:
                            {battery.sections.map((s, i) => (
                                <span key={s.name}>
                                    {i > 0 && ", "}
                                    <strong>{s.name}</strong>
                                </span>
                            ))}.
                            You will have approximately {totalTime} minutes to complete the battery.
                        </p>

                        <p>
                            It is important that you answer each question on the test, even if you do not know the answer.
                            Some of the questions might be easier than others. Just make sure you try your best.
                        </p>

                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 my-6">
                            <div className="flex">
                                <AlertCircle className="h-5 w-5 text-yellow-400 mr-3 mt-0.5" />
                                <div className="text-sm text-yellow-800">
                                    <p className="font-bold mb-1">Note:</p>
                                    There are multiple ways to arrive at the correct answer. The explanations provided demonstrate only some of the many ways to solve each question.
                                </div>
                            </div>
                        </div>

                        <p>
                            Before beginning this long test, eat a filling snack and make sure to use the restroom.
                        </p>
                    </div>
                </div>

                {/* Right Card */}
                <div className="bg-slate-50 p-8 md:p-12 md:w-1/3 border-l border-slate-100 flex flex-col justify-center">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 mb-6">
                        <h3 className="font-bold text-slate-900 mb-4 text-lg">Test Details</h3>
                        <div className="space-y-3">
                            <div className="flex items-center text-slate-600">
                                <BookOpen className="w-5 h-5 mr-3 text-rose-500" />
                                <span>{battery.sections.length} sections</span>
                            </div>
                            <div className="flex items-center text-slate-600">
                                <AlertCircle className="w-5 h-5 mr-3 text-rose-500" />
                                <span>{totalQuestions} questions</span>
                            </div>
                            <div className="flex items-center text-slate-600">
                                <Clock className="w-5 h-5 mr-3 text-rose-500" />
                                <span>{totalTime}:00 min.</span>
                            </div>
                        </div>

                        <div className="mt-8">
                            <button
                                onClick={() => navigate(`/simulation/${batteryId}/start`)}
                                className="w-full bg-rose-600 text-white rounded-lg py-3 px-4 font-bold text-lg hover:bg-rose-700 transition-colors shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                            >
                                {loading ? 'Loading...' : (hasHistory ? 'Practice Again' : 'Start Test')}
                                {!loading && <Play className="w-5 h-5 fill-current" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
