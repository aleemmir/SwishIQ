import { useState, useEffect, useRef } from "react";

export function Timer(isFinished: boolean) {
    const [seconds, setSeconds] = useState(0);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

     useEffect(() => {
        if (isFinished) return;

        timeoutRef.current = setTimeout(() => {
            setSeconds((s) => s + 1);
        }, 1000);

        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [seconds, isFinished]);

    return seconds;
}

export function formatTime(totalSeconds: number) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}