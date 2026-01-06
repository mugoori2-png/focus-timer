import { Pause, Play, RotateCcw, MonitorX } from "lucide-react";

interface ControlsProps {
    status: 'idle' | 'running' | 'paused';
    onStart: () => void;
    onPause: () => void;
    onReset: () => void;
    onExit: () => void;
}

export function Controls({ status, onStart, onPause, onReset, onExit }: ControlsProps) {
    return (
        <div className="flex items-center gap-6 z-20 mt-12">
            {status === 'running' ? (
                <button
                    onClick={onPause}
                    className="p-6 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur border border-white/20 transition-all active:scale-95 group"
                    aria-label="Pause"
                >
                    <Pause className="w-8 h-8 text-white fill-white" />
                </button>
            ) : (
                <button
                    onClick={onStart}
                    className="p-6 rounded-full bg-white text-indigo-900 hover:bg-white/90 shadow-lg shadow-indigo-900/20 transition-all active:scale-95 active:shadow-none scale-110"
                    aria-label="Start"
                >
                    <Play className="w-8 h-8 fill-current ml-1" />
                </button>
            )}

            <button
                onClick={onReset}
                className="p-4 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur border border-white/10 transition-all active:scale-95"
                aria-label="Reset"
            >
                <RotateCcw className="w-6 h-6 text-white/70 hover:text-white transition-colors" />
            </button>

            <button
                onClick={onExit}
                className="p-4 rounded-full bg-red-500/20 hover:bg-red-500/30 backdrop-blur border border-red-500/30 transition-all active:scale-95"
                aria-label="Exit"
            >
                <MonitorX className="w-6 h-6 text-red-200" />
            </button>
        </div>
    );
}
