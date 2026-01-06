import { useState, useEffect, useRef } from "react";
import { cn } from "../lib/utils";
import { useTimerEngine } from "../lib/timerEngine";
import { TimerDisplay } from "../components/TimerDisplay";
import { ProgressRing } from "../components/ProgressRing";
import { Controls } from "../components/Controls";
import { ProhibitedMentions } from "../components/ProhibitedMentions";
import { audioEngine } from "../lib/audio";

interface FocusPageProps {
    config: {
        total: number;
        study: number;
        rest: number;
        options: { alarm: boolean; mentions: boolean };
        schedule?: { phase: 'study' | 'rest'; duration: number }[];
    };
    onExit: () => void;
}

export function FocusPage({ config, onExit }: FocusPageProps) {
    const { status, phase, intervalRemaining, start, pause, reset } = useTimerEngine({
        totalTime: config.total,
        studyTime: config.study,
        restTime: config.rest,
        schedule: config.schedule
    });

    const [ringSize, setRingSize] = useState(300);
    const containerRef = useRef<HTMLDivElement>(null);

    // Custom Colors
    const [textColor, setTextColor] = useState<string | undefined>(undefined);
    const [ringColor, setRingColor] = useState<string | undefined>(undefined);
    const [showPalette, setShowPalette] = useState(false);

    const colors = [
        '#ffffff', // White
        '#f87171', // Red
        '#fb923c', // Orange
        '#facc15', // Yellow
        '#4ade80', // Green
        '#22d3ee', // Cyan
        '#60a5fa', // Blue
        '#818cf8', // Indigo
        '#c084fc', // Purple
        '#f472b6', // Pink
    ];

    useEffect(() => {
        // Start automatically
        start();
        audioEngine.setEnabled(config.options.alarm);

        // Fullscreen attempt
        const enterFullscreen = async () => {
            try {
                if (document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen();
                }
            } catch (e) {
                // Ignore user rejection
            }
        };
        enterFullscreen();

        // Resize listener for ring
        const handleResize = () => {
            if (containerRef.current) {
                const minDim = Math.min(window.innerWidth, window.innerHeight);
                setRingSize(minDim * 0.35); // Reduced size to prevent clipping
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);

        return () => {
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => { });
            }
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    // Keyboard controls
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (status === 'running') pause();
                else if (status === 'paused') start();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [status, start, pause]);

    // Calculations for Progress Rings
    // Inner: Interval
    const currentIntervalTotal = phase === 'study' ? config.study : phase === 'warmup' ? 5 : config.rest;
    // NOTE: If interval is capped by total time, this might be slightly off visually, but acceptable.
    const intervalProgress = (intervalRemaining / currentIntervalTotal) * 100;

    return (
        <div
            ref={containerRef}
            className="fixed inset-0 overflow-hidden bg-black flex flex-col items-center justify-center aurora-bg"
        >
            <ProhibitedMentions show={phase === 'study' && status === 'running' && config.options.mentions} />

            <div className="relative z-10 flex flex-col items-center">
                <div style={{ width: ringSize * 2, height: ringSize * 2 }} className="relative flex items-center justify-center">
                    <ProgressRing
                        radius={ringSize}
                        stroke={50}
                        progress={intervalProgress}
                        phase={phase}
                        color={ringColor}
                    />
                    <TimerDisplay
                        timeRemaining={intervalRemaining}
                        phase={phase}
                        color={textColor}
                    />
                </div>

                <Controls
                    status={status}
                    onStart={start}
                    onPause={pause}
                    onReset={reset}
                    onExit={onExit}
                />

                {/* Color Palette Toggle */}
                <div className="mt-8 flex flex-col items-center gap-4">
                    <button
                        onClick={() => setShowPalette(!showPalette)}
                        className="text-white/30 hover:text-white/60 transition-colors text-xs uppercase tracking-widest"
                    >
                        {showPalette ? 'Hide Colors' : 'Customize Colors'}
                    </button>

                    {showPalette && (
                        <div className="bg-black/50 backdrop-blur-md p-4 rounded-2xl border border-white/10 animate-fade-in flex flex-col gap-4">
                            <div className="flex flex-col gap-2">
                                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Text Color</span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setTextColor(undefined)}
                                        className={cn("w-6 h-6 rounded-full border border-white/20 flex items-center justify-center", !textColor && "ring-2 ring-white/50")}
                                        title="Auto"
                                    >
                                        <span className="text-[8px] text-white/50">A</span>
                                    </button>
                                    {colors.map(c => (
                                        <button
                                            key={c}
                                            onClick={() => setTextColor(c)}
                                            style={{ backgroundColor: c }}
                                            className={cn("w-6 h-6 rounded-full border border-white/10 hover:scale-110 transition-transform", textColor === c && "ring-2 ring-white")}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Ring Color</span>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setRingColor(undefined)}
                                        className={cn("w-6 h-6 rounded-full border border-white/20 flex items-center justify-center", !ringColor && "ring-2 ring-white/50")}
                                        title="Auto"
                                    >
                                        <span className="text-[8px] text-white/50">A</span>
                                    </button>
                                    {colors.map(c => (
                                        <button
                                            key={c}
                                            onClick={() => setRingColor(c)}
                                            style={{ backgroundColor: c }}
                                            className={cn("w-6 h-6 rounded-full border border-white/10 hover:scale-110 transition-transform", ringColor === c && "ring-2 ring-white")}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
