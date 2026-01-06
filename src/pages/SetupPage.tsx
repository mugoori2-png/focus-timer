import { useState, useEffect } from "react";
import { Play, Settings2, Volume2, VolumeX, Eye, EyeOff } from "lucide-react";
import { cn, parseTime } from "../lib/utils";
import { Presets } from "../components/Presets";

interface SetupPageProps {
    onStart: (config: { total: number; study: number; rest: number; options: any; schedule?: any[] }) => void;
}

export function SetupPage({ onStart }: SetupPageProps) {
    const [total, setTotal] = useState("60:00");
    const [study, setStudy] = useState("50:00");
    const [rest, setRest] = useState("10:00");
    const [schedule, setSchedule] = useState<any[] | undefined>(undefined);

    const [options, setOptions] = useState({
        alarm: true,
        mentions: true,
    });

    // Load from local storage
    useEffect(() => {
        const saved = localStorage.getItem("focus-timer-config");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.total) setTotal(parsed.total);
                if (parsed.study) setStudy(parsed.study);
                if (parsed.rest) setRest(parsed.rest);
                if (parsed.options) setOptions(parsed.options);
                // We don't necessarily need to persist schedule for now, 
                // as it's derivative of preset selection, but we could.
            } catch (e) {
                console.error("Failed to load config", e);
            }
        }
    }, []);

    const handleStart = () => {
        const totalSec = parseTime(total);
        const studySec = parseTime(study);
        const restSec = parseTime(rest);

        if (totalSec === 0 || studySec === 0) return;

        // Save
        localStorage.setItem("focus-timer-config", JSON.stringify({
            total, study, rest, options
        }));

        onStart({
            total: totalSec,
            study: studySec,
            rest: restSec,
            options,
            schedule
        });
    };

    const applyPreset = (config: { total: number; study: number; rest: number; schedule?: any[] }) => {
        setTotal(`${Math.floor(config.total / 60)}:00`);
        setStudy(`${Math.floor(config.study / 60)}:00`);
        setRest(`${Math.floor(config.rest / 60)}:00`);
        setSchedule(config.schedule);
    };

    // Clear schedule if manual edit
    const onManualChange = (setter: any, value: string) => {
        setter(value);
        setSchedule(undefined);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 aurora-bg">
            <div className="glass-panel p-8 rounded-3xl w-full max-w-md animate-fade-in">
                <div className="flex items-center gap-3 mb-8">
                    <Settings2 className="w-6 h-6 text-white/70" />
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                        타이머
                    </h1>
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/60">총시간</label>
                        <input
                            value={total}
                            onChange={(e) => onManualChange(setTotal, e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-2xl font-mono focus:outline-none focus:border-white/30 transition-colors placeholder-white/20"
                            placeholder="00:00"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/60">공부시간</label>
                            <input
                                value={study}
                                onChange={(e) => onManualChange(setStudy, e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xl font-mono focus:outline-none focus:border-white/30 transition-colors"
                                placeholder="25:00"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-white/60">휴식시간</label>
                            <input
                                value={rest}
                                onChange={(e) => onManualChange(setRest, e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xl font-mono focus:outline-none focus:border-white/30 transition-colors"
                                placeholder="05:00"
                            />
                        </div>
                    </div>

                    <Presets onSelect={applyPreset} current={{ total, study, rest }} />

                    <div className="flex gap-4">
                        <button
                            onClick={() => setOptions(o => ({ ...o, alarm: !o.alarm }))}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border transition-all",
                                options.alarm ? "bg-white/10 border-white/30 text-white" : "border-white/5 text-white/40"
                            )}
                        >
                            {options.alarm ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                            <span className="text-sm">Alarm</span>
                        </button>
                        <button
                            onClick={() => setOptions(o => ({ ...o, mentions: !o.mentions }))}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border transition-all",
                                options.mentions ? "bg-white/10 border-white/30 text-white" : "border-white/5 text-white/40"
                            )}
                        >
                            {options.mentions ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            <span className="text-sm">Mentions</span>
                        </button>
                    </div>

                    <button
                        onClick={handleStart}
                        className="w-full mt-8 bg-white text-indigo-950 rounded-xl py-4 font-bold text-lg hover:bg-white/90 transition-transform active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-white/10"
                    >
                        <Play className="w-5 h-5 fill-current" />
                        Start
                    </button>
                </div>
            </div>
        </div>
    );
}
