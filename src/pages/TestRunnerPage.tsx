import { useParams, Navigate } from 'react-router-dom';
import { TestRunner } from '../components/TestRunner';
import type { SubtestType } from '../types';

export const TestRunnerPage = () => {
    const { subtestId } = useParams<{ subtestId: string }>();

    // Basic validation or casting
    if (!subtestId) return <Navigate to="/dashboard" />;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 capitalize">
                    {subtestId.replace('_', ' ')}
                </h1>
                <p className="text-slate-500 text-sm">Level 11 Assessment</p>
            </div>
            <TestRunner subtestId={subtestId as SubtestType} />
        </div>
    );
};
