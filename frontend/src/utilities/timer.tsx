import { useState, useEffect, useRef } from "react";

export function Timer(isFinished: boolean, resetKey?: number | string) {
    const [seconds, setSeconds] = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Reset whenever resetKey changes
    useEffect(() => {
        setSeconds(0);
    }, [resetKey]);

    useEffect(() => {
    if (isFinished) return;

        intervalRef.current = setInterval(() => {
            setSeconds((s) => s + 1);
        }, 1000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isFinished]);

    return seconds;
}

export function formatTime(totalSeconds: number) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}