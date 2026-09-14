import { useState, useEffect } from "react";
import { useAuth } from "../contexts/authContext.tsx";
import { NavLink } from "react-router-dom";
import { Menu } from 'lucide-react';
import { Button } from '../components/ui/button.tsx';
import { Sheet, SheetContent, SheetTrigger } from '../components/ui/sheet.tsx';

type QuizData = {
  id: number;
  username: string | null;
  score: number;
  total_questions: number;
  percentage: number;
  seconds: number;
  points: number | null;
  played_at: string;
}

type GuessData = {
  id: number;
  username: string | null;
  guess_count: number;
  is_correct: boolean;
  mystery_player_name: string;
  seconds: number;
  points: number | null;
  played_at: string;
}

type UserProfileResponse = {
  quiz: QuizData[];
  guess: GuessData[];
}

export function Profile() {
    const { user, token } = useAuth();

    const [data, setData] = useState<UserProfileResponse>()
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch("http://localhost:8000/api/user/stats", {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        })
        .then(response => {
            if (!response.ok) throw new Error (`Network request failed: ${response.status}`);
            return response.json();
        })
        .then((data: UserProfileResponse) => {
            setData(data);
            console.log(data);
        })
        .catch((err) => {
            setError(err.message);
        })
        .finally(() => setIsLoading(false));
    }, [])

    if (isLoading) {
        return (
            <div className="quiz-error">
                <p className="text-gray-400 text-lg">Loading Stats...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="quiz-error">
                <p className="text-red-500 text-lg">Failed to Stats: {error}</p>
            </div>
        );
    }

    return (
        <div>
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost">
                    <Menu className="size-5"/>
                    </Button>
                </SheetTrigger>

                <SheetContent side="right" className='bg-shade-9 grid grid-rows-[0.20fr_repeat(2,1fr)] gap-8'>
                    <div className="flex justify-center items-center">
                        <div className="flex flex-col gap-1 p-3 bg-shade-5 rounded-md border-2 border-tint-7 mt-8 w-[80%]">
                            <span className="text-[18px] tracking-wide font-bold">{user?.username}</span>
                            <span className="text-gray-400" >{`User ID: ${user?.id}`}</span>
                        </div>
                    </div>

                    <div className="profile-game-container">
                        <div className="flex flex-col gap-0">
                            <span className="profile-game-title">On The Clock</span>
                            <span className="profile-game-subtitle">Recent Games:</span>
                        </div>

                        {data?.quiz.map(({ percentage, seconds, points }, i) => (
                            <div key={i} className="grid grid-cols-[2fr_1fr_1fr] profile-game-content">
                                <span>{points} Points</span>                  
                                <span>{`${percentage}%`}</span>
                                <span>{seconds}s</span>
                            </div>
                        ))}
                    </div>

                    <div className="profile-game-container">
                        <div className="flex flex-col gap-0">
                            <span className="profile-game-title">Unmask The Star</span>
                            <span className="profile-game-subtitle">Recent Games:</span>
                        </div>
                        

                        {data?.guess.map(({ is_correct, points, seconds, guess_count }, i) => (
                            <div key={i} className="grid grid-cols-[1fr_2fr_1fr_1fr]  profile-game-content">
                                <span className={is_correct ? 'text-green-400' : 'text-red-400'}>{is_correct ? 'W' : 'L'}</span>
                                <span>{points} Points</span>                  
                                <span>{seconds}s</span> 
                                <span>#{guess_count}</span>                
                            </div>
                        ))}
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    )
}