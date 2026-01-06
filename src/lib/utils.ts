import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatTime(seconds: number): string {
    if (seconds < 0) seconds = 0;
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function parseTime(timeString: string): number {
    if (!timeString) return 0;
    // Supports "MM", "MM:SS"
    const parts = timeString.split(':').map(Number);
    if (parts.length === 1) {
        return parts[0] * 60;
    }
    if (parts.length === 2) {
        return (parts[0] * 60) + parts[1];
    }
    return 0;
}
