import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import type { UserProfile } from '../types';
import { UserService } from '../services/userService';

interface AuthContextType {
    currentUser: User | null; // Firebase Auth User
    userProfile: UserProfile | null; // Firestore Parent Doc
    activeProfile: UserProfile | null; // Current "Masquerading" Profile (Parent or Child)
    loading: boolean;
    switchProfile: (profileId: string) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [activeProfile, setActiveProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);
            if (user) {
                // Fetch User Profile from Firestore
                const profile = await UserService.getUserProfile(user.uid);
                setUserProfile(profile);
                // Default active profile is the user themselves (Parent)
                setActiveProfile(profile);
            } else {
                setUserProfile(null);
                setActiveProfile(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const switchProfile = async (profileId: string) => {
        if (!userProfile) return;

        if (profileId === userProfile.uid) {
            setActiveProfile(userProfile);
        } else {
            // Fetch the child profile
            // Optimization: Could cache children in state, but fetching is safer for now
            const childProfile = await UserService.getUserProfile(profileId);
            if (childProfile && childProfile.parentId === userProfile.uid) {
                setActiveProfile(childProfile);
            } else {
                console.error("Unauthorized profile switch");
            }
        }
    };

    const signOut = async () => {
        await firebaseSignOut(auth);
    };

    return (
        <AuthContext.Provider value={{ currentUser, userProfile, activeProfile, loading, switchProfile, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
