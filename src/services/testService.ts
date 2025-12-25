import {
    collection,
    doc,
    setDoc,
    updateDoc,
    query,
    where,
    getDocs,
    orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import type { TestSession, SubtestType, BatteryType } from '../types';

const COLLECTION_NAME = 'test_sessions';

export interface ActiveTestSession extends TestSession {
    timeLeft: number;
    currentQuestionIndex: number;
    status: 'in-progress' | 'completed';
    lastUpdated: number;
}

export const testService = {
    /**
     * Creates a new test session in Firestore
     */
    async createSession(
        userId: string,
        subtestId: SubtestType,
        totalQuestions: number,
        durationSeconds: number
    ): Promise<ActiveTestSession> {
        const now = Date.now();

        // Infer battery from subtest (simplified logic)
        // In a real app, this mapping might be more complex or passed in
        let batteryId: BatteryType = 'verbal';
        if (subtestId.startsWith('number')) batteryId = 'quantitative';
        if (subtestId.startsWith('figure') || subtestId === 'paper_folding') batteryId = 'nonverbal';

        // Use Firestore Auto-ID
        const sessionRef = doc(collection(db, COLLECTION_NAME));
        const sessionId = sessionRef.id;

        const session: ActiveTestSession = {
            id: sessionId,
            studentId: userId,
            batteryId,
            subtestId,
            startedAt: now,
            answers: {},
            score: 0,
            totalQuestions,
            timeLeft: durationSeconds,
            currentQuestionIndex: 0,
            status: 'in-progress',
            lastUpdated: now
        };

        await setDoc(sessionRef, session);
        return session;
    },

    /**
     * Gets an active session for the user and subtest if one exists
     */
    async getActiveSession(userId: string, subtestId: SubtestType): Promise<ActiveTestSession | null> {
        const q = query(
            collection(db, COLLECTION_NAME),
            where('studentId', '==', userId),
            where('subtestId', '==', subtestId),
            where('status', '==', 'in-progress')
        );

        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) return null;

        // Return the most recent one if multiple exist (though ideally should handle this)
        const docData = querySnapshot.docs[0].data() as ActiveTestSession;
        return docData;
    },

    /**
     * Updates the progress of a test session (answers, time left, etc.)
     */
    async updateProgress(
        sessionId: string,
        progress: Partial<Pick<ActiveTestSession, 'answers' | 'timeLeft' | 'currentQuestionIndex'>>
    ): Promise<void> {
        const sessionRef = doc(db, COLLECTION_NAME, sessionId);
        await updateDoc(sessionRef, {
            ...progress,
            lastUpdated: Date.now()
        });
    },

    /**
     * Marks the test session as completed
     */
    async completeSession(sessionId: string, score: number): Promise<void> {
        const sessionRef = doc(db, COLLECTION_NAME, sessionId);
        await updateDoc(sessionRef, {
            status: 'completed',
            completedAt: Date.now(),
            score
        });
    },

    async getUserTestHistory(userId: string): Promise<ActiveTestSession[]> {
        const q = query(
            collection(db, COLLECTION_NAME),
            where("studentId", "==", userId),
            where("status", "==", "completed"),
            orderBy("completedAt", "desc")
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ActiveTestSession));
    }
};
