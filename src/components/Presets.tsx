
import { cn } from "../lib/utils";

interface PresetsProps {
    onSelect: (config: { total: number; study: number; rest: number; schedule?: { phase: 'study' | 'rest'; duration: number }[] }) => void;
    current: { total: string; study: string; rest: string };
}

export function Presets({ onSelect, current }: PresetsProps) {
    const presets = [
        {
            label: "2시간 코스",
            desc: "50분 공부 → 10분 휴식 → 1시간 공부",
            total: 120, study: 50, rest: 10,
            schedule: [
                { phase: 'study', duration: 50 * 60 },
                { phase: 'rest', duration: 10 * 60 },
                { phase: 'study', duration: 60 * 60 },
            ]
        },
        {
            label: "3시간 코스",
            desc: "50분/10분 → 50분/10분 → 1시간 공부",
            total: 180, study: 50, rest: 10,
            schedule: [
                { phase: 'study', duration: 50 * 60 },
                { phase: 'rest', duration: 10 * 60 },
                { phase: 'study', duration: 50 * 60 },
                { phase: 'rest', duration: 10 * 60 },
                { phase: 'study', duration: 60 * 60 },
            ]
        },
    ];

    return (
        <div className="flex flex-col gap-3 my-4 w-full">
            {presets.map((p, i) => {
                const isSelected =
                    current.total === `${p.total}:00` &&
                    current.study === `${p.study}:00` &&
                    current.rest === `${p.rest}:00`;

                return (
                    <button
                        key={i}
                        onClick={() => onSelect({
                            total: p.total * 60,
                            study: p.study * 60,
                            rest: p.rest * 60,
                            schedule: p.schedule as any
                        })}
                        className={cn(
                            "flex items-center justify-between px-5 py-4 rounded-xl border transition-all group text-left w-full",
                            isSelected
                                ? "bg-white/20 border-white/40 shadow-lg shadow-white/5"
                                : "bg-white/5 border-white/10 hover:bg-white/10"
                        )}
                    >
                        <span className={cn("font-bold transition-colors", isSelected ? "text-white" : "text-white/70 group-hover:text-white/90")}>{p.label}</span>
                        <span className={cn("text-sm transition-colors", isSelected ? "text-white/80" : "text-white/50")}>{p.desc}</span>
                    </button>
                );
            })}
        </div>
    );
}
