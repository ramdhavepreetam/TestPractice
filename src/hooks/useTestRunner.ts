import { useState, useEffect, useCallback, useRef } from 'react';
import type { Question, SubtestType, TestSession } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { testService } from '../services/testService';

interface UseTestRunnerProps {
    subtestId: SubtestType;
    durationSeconds?: number;
    onComplete?: (result: TestSession) => void;
}

export const useTestRunner = ({ subtestId, durationSeconds = 600, onComplete }: UseTestRunnerProps) => {
    const { activeProfile, currentUser } = useAuth();
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({}); // valid questionId -> optionId
    const [timeLeft, setTimeLeft] = useState(durationSeconds);
    const [status, setStatus] = useState<'loading' | 'running' | 'completed' | 'error'>('loading');
    const [error, setError] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const parsedDurationRef = useRef<number | null>(null);

    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // load questions
    useEffect(() => {
        const loadQuestions = async () => {
            try {
                // Import the master questions file
                // Found in src/data/level11/questions.json
                const questionsData = (await import('../data/level11/questions.json')).default;
                let data: Question[] = [];

                // Find the section that matches our subtestId
                // The structure is batteries -> sections -> questions
                for (const battery of questionsData.batteries) {
                    for (const section of battery.sections) {
                        // Normalize section name to match subtestId (e.g. "Verbal Analogies" -> "verbal_analogies")
                        const sectionId = section.name.toLowerCase().replace(/ /g, '_');
                        if (sectionId === subtestId) {
                            // Extract time limit
                            const timeMatch = section.time_limit?.match(/(\d+)/);
                            const foundDuration = timeMatch ? parseInt(timeMatch[1], 10) * 60 : 600;
                            parsedDurationRef.current = foundDuration;
                            console.log(`[useTestRunner] Found duration for ${subtestId}: ${foundDuration}`);

                            const isNonVerbal = battery.id === 'nonverbal';
                            // Special handling for Figure Matrices where options are A,B,C,D,E but text is just "A","B"...
                            // For nonverbal, we expect the TEXT to be empty and the IMAGE to be present.

                            data = section.questions.map((q: any) => {
                                const qId = q.id;

                                // Construct Image Path: /questions/{battery_id}/{section_id}/{question_id}.png
                                // We will use public folder for this.
                                const questionImage = isNonVerbal
                                    ? `/questions/${battery.id}/${sectionId}/q${qId}.png`
                                    : undefined;

                                return {
                                    id: `${subtestId}_${qId}`,
                                    type: 'multiple-choice',
                                    instruction: section.instructions,
                                    content: {
                                        text: isNonVerbal ? undefined : q.text, // Nonverbal usually relies on image
                                        imageUrl: questionImage,
                                    },
                                    options: Object.entries(q.options || { "A": "A", "B": "B", "C": "C", "D": "D", "E": "E" }).map(([key, val]) => ({
                                        id: `${subtestId}_${qId}_${key}`,
                                        text: isNonVerbal ? key : val as string, // For nonverbal, option text is just A, B, C... (or we could have option images too)
                                        // For now, assuming options are part of the main question image or separate images?
                                        // The PDF usually has "Option A, B, C" inside the question block or below it. 
                                        // If we want separate images for options: /questions/.../q1_A.png
                                    })),
                                    correctOptionId: `${subtestId}_${qId}_${q.answer}`
                                };
                            });
                            break;
                        }
                    }
                    if (data.length > 0) break;
                }

                if (!data || data.length === 0) {
                    console.warn(`No questions found for ${subtestId}`);
                    setError("No questions found for this test.");
                    setStatus('error');
                    return;
                }

                setQuestions(data);
            } catch (err) {
                console.error("Failed to load questions", err);
                setError("Failed to load questions. Please try again.");
                setStatus('error');
            }
        };

        loadQuestions();
    }, [subtestId]);

    // Initialize or Resume Session
    useEffect(() => {
        // If questions haven't loaded yet or we hit an error, do nothing
        if (questions.length === 0 || status === 'error') return;

        // If user not fully loaded yet
        if (!activeProfile) {
            if (currentUser) {
                // User is logged in but profile is missing?
                console.warn("User logged in but no profile found.");
                // We could error out, or just wait. Let's wait a bit, typically profile comes quickly.
                // Ideally AuthContext 'loading' handles this.
            }
            return;
        }

        const initSession = async () => {
            // If already initialized, skip
            if (sessionId) return;

            try {
                // Check for existing active session
                const existing = await testService.getActiveSession(activeProfile.uid, subtestId);

                if (existing) {
                    console.log("Resuming session", existing);
                    setSessionId(existing.id);
                    setAnswers(existing.answers || {});
                    setCurrentIndex(existing.currentQuestionIndex || 0);
                    setTimeLeft(existing.timeLeft ?? (parsedDurationRef.current || durationSeconds));
                } else {
                    console.log("Creating new session");
                    const durationToUse = parsedDurationRef.current || durationSeconds;
                    const newSession = await testService.createSession(
                        activeProfile.uid,
                        subtestId,
                        questions.length,
                        durationToUse
                    );
                    setSessionId(newSession.id);
                    setTimeLeft(durationToUse);
                    setAnswers({});
                    setCurrentIndex(0);
                }
                setStatus('running');
            } catch (err) {
                console.error("Failed to init session", err);
                setError(err instanceof Error ? err.message : "Failed to initialize test session.");
                setStatus('error');
            }
        };

        initSession();
    }, [activeProfile, currentUser, subtestId, questions.length, durationSeconds, sessionId, status]);

    // Timer logic
    useEffect(() => {
        if (status === 'running' && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        finishTest();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [status]);

    const [isSaving, setIsSaving] = useState(false);

    // Save Progress Debounced (or on specific triggers)
    const saveProgress = useCallback(async (newAnswers: Record<string, string>, newTime: number, newIndex: number) => {
        if (!sessionId) return;

        setIsSaving(true);
        try {
            await testService.updateProgress(sessionId, {
                answers: newAnswers,
                timeLeft: newTime,
                currentQuestionIndex: newIndex
            });
        } catch (err) {
            console.error("Failed to save progress", err);
        } finally {
            setIsSaving(false);
        }
    }, [sessionId]);

    // Periodic save for timer (every 10s to avoid too many writes, or rely on other actions)
    useEffect(() => {
        if (status !== 'running' || !sessionId) return;

        const interval = setInterval(() => {
            saveProgress(answers, timeLeft, currentIndex);
        }, 10000); // Save every 10 seconds

        return () => clearInterval(interval);
    }, [status, sessionId, answers, timeLeft, currentIndex, saveProgress]);


    const selectAnswer = (optionId: string) => {
        const currentQ = questions[currentIndex];
        const newAnswers = {
            ...answers,
            [currentQ.id]: optionId
        };
        setAnswers(newAnswers);

        // Save immediately on answer change
        saveProgress(newAnswers, timeLeft, currentIndex);
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            const newIndex = currentIndex + 1;
            setCurrentIndex(newIndex);
            saveProgress(answers, timeLeft, newIndex);
        }
    };

    const prevQuestion = () => {
        if (currentIndex > 0) {
            const newIndex = currentIndex - 1;
            setCurrentIndex(newIndex);
            saveProgress(answers, timeLeft, newIndex);
        }
    };

    const calculateScore = useCallback(() => {
        let correct = 0;
        questions.forEach(q => {
            if (answers[q.id] === q.correctOptionId) {
                correct++;
            }
        });
        return correct;
    }, [questions, answers]);

    const finishTest = async () => {
        if (status === 'completed') return;

        if (timerRef.current) clearInterval(timerRef.current);

        const finalScore = calculateScore();
        setScore(finalScore);
        setStatus('completed');

        if (sessionId) {
            await testService.completeSession(sessionId, finalScore);
        }

        const result: TestSession = {
            id: sessionId || crypto.randomUUID(),
            studentId: activeProfile?.uid || 'unknown',
            batteryId: 'verbal', // Simplified
            subtestId,
            startedAt: Date.now(),
            answers,
            score: finalScore,
            totalQuestions: questions.length,
            status: 'completed'
        };

        if (onComplete) onComplete(result);
    };

    return {
        questions,
        currentQuestion: questions[currentIndex],
        currentIndex,
        totalQuestions: questions.length,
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
    };
};
