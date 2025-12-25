import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserService } from '../services/userService';
import type { UserProfile } from '../types';
import { LogOut, Users, GraduationCap, LayoutDashboard } from 'lucide-react';
import clsx from 'clsx';
import { AddStudentModal } from './AddStudentModal';

export const Layout = () => {
    const { userProfile, activeProfile, switchProfile, signOut } = useAuth();
    const [childrenProfiles, setChildrenProfiles] = useState<UserProfile[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchChildren = async () => {
            if (userProfile && userProfile.role === 'parent') {
                const children = await UserService.getChildren(userProfile.uid);
                setChildrenProfiles(children);
            }
        };
        fetchChildren();
    }, [userProfile]);

    const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

    const handleCreateChild = () => {
        setIsAddStudentModalOpen(true);
    };

    const onAddStudent = async (name: string) => {
        if (!userProfile) return;
        const newChild = await UserService.createChildProfile(userProfile.uid, name);
        setChildrenProfiles([...childrenProfiles, newChild]);
    };

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <GraduationCap className="w-8 h-8 text-indigo-600" />
                    <Link to="/dashboard" className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                        CogAT Prep
                    </Link>
                </div>

                <div className="flex items-center gap-6">
                    <Link to="/dashboard" className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 font-medium transition-colors">
                        <LayoutDashboard className="w-4 h-4" />
                        Dashboard
                    </Link>

                    {userProfile && (
                        <div className="relative group">
                            <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors">
                                <Users className="w-4 h-4 text-slate-500" />
                                <span className="text-sm font-medium">
                                    {activeProfile?.displayName || 'Select Profile'}
                                </span>
                            </button>

                            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all transform origin-top-right">
                                <div className="p-2 space-y-1">
                                    <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                        Switch Profile
                                    </div>
                                    <button
                                        onClick={() => userProfile && switchProfile(userProfile.uid)}
                                        className={clsx(
                                            "w-full text-left px-3 py-2 text-sm rounded-md transition-colors",
                                            activeProfile?.uid === userProfile.uid ? "bg-indigo-50 text-indigo-700" : "hover:bg-slate-50"
                                        )}
                                    >
                                        {userProfile.displayName} (Parent)
                                    </button>
                                    {childrenProfiles.map(child => (
                                        <button
                                            key={child.uid}
                                            onClick={() => switchProfile(child.uid)}
                                            className={clsx(
                                                "w-full text-left px-3 py-2 text-sm rounded-md transition-colors",
                                                activeProfile?.uid === child.uid ? "bg-indigo-50 text-indigo-700" : "hover:bg-slate-50"
                                            )}
                                        >
                                            {child.displayName}
                                        </button>
                                    ))}
                                    <div className="h-px bg-slate-100 my-1" />
                                    {userProfile.role === 'parent' && (
                                        <button
                                            onClick={handleCreateChild}
                                            className="w-full text-left px-3 py-2 text-sm rounded-md text-slate-500 hover:text-indigo-600 hover:bg-slate-50 font-medium"
                                        >
                                            + Add Student
                                        </button>
                                    )}
                                    <button
                                        onClick={handleSignOut}
                                        className="w-full text-left px-3 py-2 text-sm rounded-md text-red-600 hover:bg-red-50 flex items-center gap-2"
                                    >
                                        <LogOut className="w-3 h-3" />
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-6 py-8">
                <Outlet />
            </main>

            <AddStudentModal
                isOpen={isAddStudentModalOpen}
                onClose={() => setIsAddStudentModalOpen(false)}
                onAdd={onAddStudent}
            />
        </div>
    );
};
