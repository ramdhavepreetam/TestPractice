export type BatteryType = 'verbal' | 'quantitative' | 'nonverbal';

export type SubtestType =
    // Verbal
    | 'verbal_analogies' | 'sentence_completion' | 'verbal_classification'
    // Quantitative
    | 'number_analogies' | 'number_puzzles' | 'number_series'
    // Nonverbal
    | 'figure_matrices' | 'paper_folding' | 'figure_classification';

export interface Question {
    id: string;
    type: SubtestType;
    difficulty: 1 | 2 | 3;
    tags: string[];
    instruction: string;

    content: {
        text?: string;
        imageUrl?: string;
        matrixGrid?: string[]; // Array of image URLs for matrix
    };

    options: {
        id: string;
        text?: string;
        imageUrl?: string;
    }[];

    correctOptionId: string;
    explanation: string;
}

export interface TestSession {
    id: string;
    studentId: string;
    batteryId: BatteryType;
    subtestId?: SubtestType; // Can be a full battery or single subtest
    startedAt: number;
    completedAt?: number;
    answers: Record<string, string>; // questionId -> optionId
    score: number;
    totalQuestions: number;
    timeLeft?: number; // active session state
    currentQuestionIndex?: number; // active session state
    status: 'in-progress' | 'completed' | 'abandoned';
}

// UserProfile remains unchanged
export type UserRole = 'parent' | 'student';

export interface UserProfile {
    uid: string;
    email?: string;
    displayName: string;
    role: UserRole;
    parentId?: string; // If student
    childIds?: string[]; // If parent
    membershipTier: 'free' | 'single_pack' | 'family';
    createdAt: number;
    updatedAt: number;
}
