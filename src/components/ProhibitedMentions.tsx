import { useEffect, useState } from "react";
import { cn } from "../lib/utils";

const MENTIONS = [
    "휴대폰 금지", "유튜브 금지", "SNS 금지", "딴생각 금지", "물 마시고 집중",
    "지금은 몰입", "1분만 더 버티자", "자리 이탈 금지", "목표만 생각", "지금이 승부처"
];

interface ProhibitedMentionsProps {
    show: boolean;
}

export function ProhibitedMentions({ show }: ProhibitedMentionsProps) {
    const [index, setIndex] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!show) {
            setVisible(false);
            return;
        }

        // Initial show
        setVisible(true);

        const interval = setInterval(() => {
            setVisible(false);
            setTimeout(() => {
                setIndex(prev => (prev + 1) % MENTIONS.length);
                setVisible(true);
            }, 500); // Wait for fade out
        }, 8000); // Change every 8s

        return () => clearInterval(interval);
    }, [show]);

    if (!show) return null;

    return (
        <div className="absolute top-1/4 w-full text-center pointer-events-none z-0">
            <h2
                className={cn(
                    "text-3xl md:text-5xl font-bold text-white/10 tracking-widest uppercase transition-all duration-1000 transform",
                    visible ? "opacity-20 translate-y-0 scale-100" : "opacity-0 translate-y-4 scale-95"
                )}
            >
                {MENTIONS[index]}
            </h2>
        </div>
    );
}
