import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TestRunner } from './TestRunner'; // We'll reuse the single test runner
import questionsData from '../data/level11/questions.json';
import { CheckCircle, ArrowRight } from 'lucide-react';
import { testService } from '../services/testService';
import { useAuth } from '../contexts/AuthContext';

export const SimulationTestRunner = () => {
    const { batteryId } = useParams<{ batteryId: string }>();
    const navigate = useNavigate();
    const { activeProfile } = useAuth();

    // State
    const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
    const [intermission, setIntermission] = useState(false);
    const [finished, setFinished] = useState(false);

    // Derived
    const battery = questionsData.batteries.find(b => b.id === batteryId);

    if (!battery) return <div>Battery not found</div>;

    const sections = battery.sections;
    const currentSection = sections[currentSectionIndex];
    // Helper to get ID from name "Verbal Analogies" -> "verbal_analogies"
    // Ideally the JSON would have explicit IDs for sections, but we can generate them safely
    // Or we rely on the `useTestRunner` finding the section by matching strings?
    // Let's create a safe ID generator that matches what useTestRunner expects aka "verbal_analogies"

    // UPDATE: The useTestRunner expects "subtestId". 
    // In questions.json, sections don't have IDs, just names.
    // However, the previous logic in `useTestRunner.ts` iterates sections to find one.
    // We need to pass something that `useTestRunner` can use to load data.
    // Actually, `useTestRunner` takes `subtestId`.

    // Let's generate the ID expected by existing logic
    const getSubtestId = (sectionName: string) => {
        // e.g. "Verbal Analogies" -> "verbal_analogies"
        return sectionName.toLowerCase().replace(/ /g, '_');
    };

    const currentSubtestId = getSubtestId(currentSection.name);

    const handleSectionComplete = (score: number, total: number) => {
        // When a subtest completes, we show intermission
        setIntermission(true);
    };

    const handleNextSection = () => {
        if (currentSectionIndex < sections.length - 1) {
            setCurrentSectionIndex(prev => prev + 1);
            setIntermission(false);
        } else {
            // Finished all sections
            setFinished(true);
            // Ideally navigate to a Battery Summary page
            // For now, back to dashboard or a summary view
        }
    };

    if (finished) {
        return (
            <div className="max-w-2xl mx-auto py-16 px-4 text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Battery Complete!</h2>
                <p className="text-lg text-slate-600 mb-8">
                    You have successfully completed all {sections.length} sections of the {battery.name}.
                </p>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors"
                >
                    Return to Dashboard
                </button>
            </div>
        );
    }

    if (intermission) {
        const nextSection = sections[currentSectionIndex + 1];

        // Final section check
        if (!nextSection) {
            // Should have been caught by handleNextSection logic but for safety
            setFinished(true);
            return null;
        }

        return (
            <div className="max-w-3xl mx-auto py-16 px-4">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-8 h-8 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Section Complete</h2>
                    <p className="text-slate-600 mb-8">
                        Great job completing {currentSection.name}. Take a moment to breathe before starting the next section.
                    </p>

                    <div className="bg-slate-50 rounded-xl p-6 mb-8 text-left border border-slate-100">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">UP NEXT</h4>
                        <h3 className="text-xl font-bold text-slate-900">{nextSection.name}</h3>
                        <p className="text-sm text-slate-500 mt-1">{nextSection.questions.length} questions • {nextSection.time_limit}</p>
                    </div>

                    <button
                        onClick={handleNextSection}
                        className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                    >
                        Start Next Section
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </div>
            </div>
        );
    }

    // Render the TestRunner for the specific subtest
    // We key it by subtestId to force a fresh mount for each section
    return (
        <TestRunner
            key={currentSubtestId}
            subtestId={currentSubtestId}
            onComplete={handleSectionComplete}
            isSimulationMode={true}
            subtestTitle={currentSection.name}
        />
    );
};
