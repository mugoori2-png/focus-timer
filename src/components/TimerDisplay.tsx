import { cn, formatTime } from "../lib/utils";

interface TimerDisplayProps {
    timeRemaining: number;
    phase: 'study' | 'rest' | 'finished' | 'warmup';
    color?: string;
    className?: string;
}

export function TimerDisplay({ timeRemaining, phase, color, className }: TimerDisplayProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center z-10", className)}>
            <div
                className={cn(
                    "text-[16vmin] leading-none font-bold tracking-tighter tabular-nums drop-shadow-2xl transition-colors duration-500"
                )}
                style={{ color: color || (phase === 'study' ? "white" : phase === 'warmup' ? "#22d3ee" : "#facc15") }}
            >
                {formatTime(timeRemaining)}
            </div>

            <div className="mt-2 text-xl text-white/40 uppercase tracking-widest font-semibold h-8">
                {phase === 'study' ? '' : phase === 'rest' ? '휴식' : phase === 'warmup' ? '준비' : '종료'}
            </div>
        </div>
    );
}
