import { useState } from "react";
import { Button } from "./components/ui/button";

export function Leaderboard() {
    return (
       <div className="w-full min-h-screen flex flex-col items-center">

            <div className="mt-8">
                <Button className="lb-btn">Quiz</Button>
                <Button className="lb-btn">Guesser</Button>
            </div>

            <div className="flex flex-col items-center p-6 gap-15 mt-4 *:w-175 rounded-sm min-w-75 w-[80%] max-w-250 bg-tint-5 border-2 border-white">



            </div>
       </div>
    )
}