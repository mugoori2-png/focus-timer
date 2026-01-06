import { useState, useEffect, useRef, useCallback } from 'react';
import { audioEngine } from './audio';

export type TimerPhase = 'study' | 'rest' | 'finished' | 'warmup';
export type TimerStatus = 'idle' | 'running' | 'paused';

interface TimerConfig {
    totalTime: number; // in seconds
    studyTime: number; // in seconds
    restTime: number; // in seconds
    schedule?: { phase: 'study' | 'rest'; duration: number }[];
}

export function useTimerEngine(config: TimerConfig) {
    const [status, setStatus] = useState<TimerStatus>('idle');
    const [phase, setPhase] = useState<TimerPhase>('warmup');

    // Schedule management
    const [scheduleIndex, setScheduleIndex] = useState(0);

    // Time remaining in the current phase
    const [intervalRemaining, setIntervalRemaining] = useState(5); // Start with 5s warmup
    // Total time remaining for the whole session
    const [totalRemaining, setTotalRemaining] = useState(config.totalTime);

    const intervalRef = useRef<number | null>(null);

    // Initialize/Reset
    const reset = useCallback(() => {
        setStatus('idle');
        setPhase('warmup');
        setTotalRemaining(config.totalTime);
        setIntervalRemaining(5); // Reset to 5s warmup
        setScheduleIndex(0);
        if (intervalRef.current) clearInterval(intervalRef.current);
    }, [config]);

    // Handle phase switching and time ticking
    useEffect(() => {
        if (status !== 'running') {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            return;
        }

        intervalRef.current = window.setInterval(() => {
            // Only decrement total time if strict mode? 
            // Let's NOT decrement total time during warmup.
            if (phase !== 'warmup') {
                setTotalRemaining(prev => {
                    if (prev <= 1) {
                        // Finish session
                        setStatus('idle');
                        setPhase('finished');
                        audioEngine.play('finish');
                        return 0;
                    }
                    return prev - 1;
                });
            }

            setIntervalRemaining(prev => {
                if (prev <= 0.2) {
                    // Switch phase logic
                    if (phase === 'warmup') {
                        // Start first item in schedule if exists, otherwise standard study
                        if (config.schedule && config.schedule.length > 0) {
                            const first = config.schedule[0];
                            setPhase(first.phase);
                            audioEngine.play('start');
                            return first.duration;
                        } else {
                            setPhase('study');
                            audioEngine.play('start');
                            return config.studyTime;
                        }
                    }

                    // Normal phase transitions
                    if (config.schedule) {
                        // Using custom schedule
                        const nextIndex = scheduleIndex + 1;
                        if (nextIndex >= config.schedule.length) {
                            // Schedule complete
                            setStatus('idle');
                            setPhase('finished');
                            audioEngine.play('finish');
                            return 0;
                        }

                        setScheduleIndex(nextIndex);
                        const nextItem = config.schedule[nextIndex];
                        setPhase(nextItem.phase);
                        audioEngine.play(nextItem.phase === 'study' ? 'start' : 'rest');
                        return nextItem.duration;
                    } else {
                        // Standard loop behavior
                        const nextPhase = phase === 'study' ? 'rest' : 'study';
                        const nextDuration = nextPhase === 'study' ? config.studyTime : config.restTime;

                        setPhase(nextPhase);
                        audioEngine.play(nextPhase === 'study' ? 'start' : 'rest');

                        return nextDuration;
                    }
                }

                // Countdown sound (5, 4, 3, 2, 1) to transition
                if (prev <= 6 && prev > 1) {
                    audioEngine.play('tick');
                }

                return prev - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [status, phase, config, scheduleIndex]);

    // Correction for capping interval by total time
    // This effect ensures we don't show an interval longer than total time
    useEffect(() => {
        if (totalRemaining < intervalRemaining) {
            setIntervalRemaining(totalRemaining);
        }
    }, [totalRemaining, intervalRemaining]);

    const start = () => {
        if (status === 'idle') {
            audioEngine.play('start');
        }
        setStatus('running');
        audioEngine.resume(); // Ensure audio context is ready
    };

    const pause = () => setStatus('paused');
    const stop = () => reset(); // Or maybe just set to idle without reset? Requirement says "Stop: Setup으로", handled by UI.

    return {
        status,
        phase,
        intervalRemaining,
        totalRemaining,
        start,
        pause,
        reset,
        stop // Exposed for convenience
    };
}
