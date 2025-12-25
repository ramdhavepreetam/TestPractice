import React, { useState } from 'react';
import { useTestRunner } from '../hooks/useTestRunner';
import type { SubtestType } from '../types';
import { Clock, CheckCircle, ChevronLeft, ChevronRight, PenTool, Loader2 } from 'lucide-react';
import { Scratchpad } from './Scratchpad';
import { clsx } from 'clsx';
import { useNavigate } from 'react-router-dom';

interface TestRunnerProps {
    subtestId: SubtestType;
    onComplete?: (score: number, total: number) => void;
    isSimulationMode?: boolean;
    subtestTitle?: string;
}

export const TestRunner: React.FC<TestRunnerProps> = ({ subtestId, onComplete, isSimulationMode, subtestTitle }) => {
    const navigate = useNavigate();
    const {
        currentQuestion,
        currentIndex,
        totalQuestions,
        status,
        timeLeft,
        answers,
        score,
        isSaving,
        error,
        selectAnswer,
        nextQuestion,
        prevQuestion,
        finishTest
    } = useTestRunner({ subtestId });

    // In simulation mode, when test completes, notify parent immediately
    React.useEffect(() => {
        if (status === 'completed' && isSimulationMode && onComplete) {
            onComplete(score, totalQuestions);
        }
    }, [status, isSimulationMode, onComplete, score, totalQuestions]);

    const [showScratchpad, setShowScratchpad] = useState(false);

    const formatTime = (seconds: number) => {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;
        return `${min}:${sec.toString().padStart(2, '0')}`;
    };

    const isQuantitative = subtestId.startsWith('number');

    if (status === 'loading') {
        return (
            <div className="p-10 text-center flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <p className="text-slate-500 font-medium">Loading Test...</p>
            </div>
        );
    }

    if (error || status === 'error') {
        return (
            <div className="p-10 text-center">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block mb-4">
                    {error || "An error occurred while loading the test."}
                </div>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="block mx-auto px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (status === 'completed' && !isSimulationMode) {
        return (
            <div className="max-w-xl mx-auto text-center py-20">
                <div className="bg-green-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Test Completed!</h2>
                <p className="text-slate-600 mb-8">Your answers have been submitted.</p>
                <div className="text-xl font-bold text-indigo-600 mb-8">Score: {score} / {totalQuestions}</div>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    if (!currentQuestion) return <div>Error loading question.</div>;

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4">
                    {!isSimulationMode && (
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="text-slate-500 hover:text-slate-700 font-medium flex items-center"
                            title="Back to Dashboard"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                    )}
                    <div className="flex flex-col">
                        {subtestTitle && <span className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">{subtestTitle}</span>}
                        <span className="font-mono font-bold text-xl text-indigo-600">
                            Q{currentIndex + 1} <span className="text-slate-400 font-normal">/ {totalQuestions}</span>
                        </span>
                    </div>
                    {isSaving && (
                        <span className="flex items-center gap-1 text-xs font-medium text-slate-400 animate-pulse">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Saving...
                        </span>
                    )}
                    {isQuantitative && (
                        <button
                            onClick={() => setShowScratchpad(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-lg text-sm font-medium hover:bg-yellow-100"
                        >
                            <PenTool className="w-4 h-4" />
                            Scratchpad
                        </button>
                    )}
                </div>

                <div className={clsx(
                    "flex items-center gap-2 font-mono font-medium px-4 py-2 rounded-lg",
                    timeLeft < 60 ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-700"
                )}>
                    <Clock className="w-4 h-4" />
                    {formatTime(timeLeft)}
                </div>
            </div>

            {/* Question Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 min-h-[400px] flex flex-col">
                <p className="text-slate-500 mb-6 font-medium uppercase tracking-wide text-xs">
                    {currentQuestion.instruction}
                </p>

                <div className="flex-1 mb-10 flex flex-col items-center justify-center text-center">
                    {currentQuestion.content.text && (
                        <h3 className="text-2xl font-bold text-slate-900 leading-relaxed max-w-2xl">
                            {currentQuestion.content.text}
                        </h3>
                    )}
                    {currentQuestion.content.matrixGrid && (
                        <div className="grid grid-cols-2 gap-4">
                            {currentQuestion.content.matrixGrid.map((img, i) => (
                                <img key={i} src={img} alt={`Grid ${i}`} className="w-32 h-32 object-contain border border-slate-200 rounded-lg" />
                            ))}
                        </div>
                    )}
                    {currentQuestion.content.imageUrl && (
                        <img src={currentQuestion.content.imageUrl} alt="Question" className="max-h-64 object-contain" />
                    )}
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentQuestion.options.map((opt) => {
                        const isSelected = answers[currentQuestion.id] === opt.id;
                        return (
                            <button
                                key={opt.id}
                                onClick={() => selectAnswer(opt.id)}
                                className={clsx(
                                    "p-4 rounded-xl border-2 text-left transition-all",
                                    isSelected
                                        ? "border-indigo-600 bg-indigo-50 shadow-md ring-1 ring-indigo-600"
                                        : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={clsx(
                                        "w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold border",
                                        isSelected ? "bg-indigo-600 text-white border-transparent" : "bg-white text-slate-400 border-slate-300"
                                    )}>
                                        {opt.id.split('_').pop()}
                                    </div>
                                    {opt.text && <span className="font-medium text-slate-700">{opt.text}</span>}
                                    {opt.imageUrl && <img src={opt.imageUrl} alt="Option" className="h-16 object-contain" />}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8">
                <button
                    onClick={prevQuestion}
                    disabled={currentIndex === 0}
                    className="px-6 py-3 rounded-xl font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    <ChevronLeft className="w-5 h-5" />
                    Previous
                </button>

                {currentIndex === totalQuestions - 1 ? (
                    <button
                        onClick={finishTest}
                        className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-transform hover:-translate-y-0.5"
                    >
                        Submit Test
                    </button>
                ) : (
                    <button
                        onClick={nextQuestion}
                        className="px-6 py-3 rounded-xl font-medium text-indigo-600 hover:bg-indigo-50 flex items-center gap-2"
                    >
                        Next
                        <ChevronRight className="w-5 h-5" />
                    </button>
                )}
            </div>

            {showScratchpad && <Scratchpad onClose={() => setShowScratchpad(false)} />}
        </div>
    );
};
