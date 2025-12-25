import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';

export const LandingPage = () => {
    const navigate = useNavigate();
    const { userProfile } = useAuth();

    useEffect(() => {
        if (userProfile) {
            navigate('/dashboard');
        }
    }, [userProfile, navigate]);

    return (
        <div className="min-h-screen bg-white">
            <nav className="border-b border-slate-100 p-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <GraduationCap className="w-8 h-8 text-indigo-600" />
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                        CogAT Prep
                    </span>
                </div>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="text-slate-600 font-medium hover:text-indigo-600">
                        Log In
                    </Link>
                    <Link to="/signup" className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors">
                        Sign Up
                    </Link>
                </div>
            </nav>

            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="bg-indigo-50 p-4 rounded-2xl mb-8">
                    <GraduationCap className="w-16 h-16 text-indigo-600" />
                </div>

                <h1 className="text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
                    Master the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">CogAT Level 11</span>
                </h1>

                <p className="text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed">
                    The most advanced, cost-effective preparation platform for Grade 5 students.
                    Featuring full-length simulations, detailed analytics, and family membership support.
                </p>

                <div className="flex gap-4 mb-16">
                    <button
                        onClick={() => navigate('/signup')}
                        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-1 flex items-center gap-2"
                    >
                        Start Your Free Trial
                        <ArrowRight className="w-5 h-5" />
                    </button>
                    <button className="px-8 py-4 bg-white text-slate-700 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 transition-all">
                        View Demo
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl text-left">
                    {[
                        "Verbal Battery Reasoning",
                        "Quantitative Problem Solving",
                        "Nonverbal Spatial Logic"
                    ].map((feature, i) => (
                        <div key={i} className="flex items-start gap-3">
                            <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                            <span className="text-lg font-medium text-slate-800">{feature}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
