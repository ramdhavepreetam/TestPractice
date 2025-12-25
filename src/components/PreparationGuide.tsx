import { Lightbulb, CheckCircle2, Target, BrainCircuit } from 'lucide-react';

export const PreparationGuide = () => {
    return (
        <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
            <div className="flex items-start gap-4">
                <div className="p-3 bg-white rounded-xl shadow-sm text-indigo-600">
                    <Lightbulb className="w-6 h-6" />
                </div>
                <div className="space-y-4 flex-1">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Student Preparation Guide</h2>
                        <p className="text-slate-600 mt-1">Follow these steps to get the most out of your practice sessions.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-50">
                            <div className="flex items-center gap-2 mb-2 text-indigo-700 font-semibold">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>Daily Routine</span>
                            </div>
                            <p className="text-sm text-slate-600">
                                Try to complete at least one battery (3 subtests) every day. Consistency is key to building cognitive skills.
                            </p>
                        </div>

                        <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-50">
                            <div className="flex items-center gap-2 mb-2 text-indigo-700 font-semibold">
                                <Target className="w-5 h-5" />
                                <span>Focus Areas</span>
                            </div>
                            <p className="text-sm text-slate-600">
                                Review your analytics to identify weak areas. Spend extra time practicing those specific question types.
                            </p>
                        </div>

                        <div className="bg-white p-4 rounded-xl shadow-sm border border-indigo-50">
                            <div className="flex items-center gap-2 mb-2 text-indigo-700 font-semibold">
                                <BrainCircuit className="w-5 h-5" />
                                <span>Test Strategies</span>
                            </div>
                            <p className="text-sm text-slate-600">
                                Read each question carefully. Eliminate obviously wrong answers first to improve your chances.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
