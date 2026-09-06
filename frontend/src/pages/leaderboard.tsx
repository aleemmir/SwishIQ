import { useState, useEffect } from "react";
import { Button } from "../components/ui/button";

type QuizResult = {
  id: number;
  username: string | null;
  score: number;
  total_questions: number;
  percentage: number;
  seconds: number;
  points: number | null;
  played_at: string;
}

type GuessResult = {
  id: number;
  username: string | null;
  guess_count: number;
  is_correct: boolean;
  mystery_player_name: string;
  seconds: number;
  points: number | null;
  played_at: string;
}

type LeaderboardResponse = {
  quiz: QuizResult[];
  guess: GuessResult[];
}

export function Leaderboard() {
    const [gameData, setGameData] = useState<LeaderboardResponse>()
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [currentGame, setCurrentGame] = useState<GuessResult[] | QuizResult[] | undefined>();

    const quizData = currentGame == gameData?.quiz;
    const guessData = currentGame == gameData?.guess;

    useEffect(() => {
        fetch("http://localhost:8000/api/leaderboard")
        .then(response => {
            if (!response.ok) throw new Error (`Network request failed: ${response.status}`);
            return response.json();
        })
        .then((data: LeaderboardResponse) => {
            setGameData(data);
            // Initially set current game to Quiz
            setCurrentGame(data.quiz)
        })
        .catch((err) => {
            setError(err.message);
        })
        .finally(() => setIsLoading(false));
    }, [])

    function handleGameChange(game: QuizResult[] | GuessResult[] | undefined) {
        setCurrentGame(game);
    }

    if (isLoading) {
        return (
            <div className="quiz-error">
                <p className="text-gray-400 text-lg">Loading Leaderboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="quiz-error">
                <p className="text-red-500 text-lg">Failed to load leaderboard: {error}</p>
            </div>
        );
    }
    
    return (
       <div className="w-full min-h-screen flex flex-col items-center">
            <div className="mt-8 flex gap-9">
                <Button className={`lb-btn ${quizData ? 'lb-active' : 'lb-hover'}`} onClick={() => handleGameChange(gameData?.quiz)}>On The Clock</Button>
                <Button className={`lb-btn ${guessData ? 'lb-active' : 'lb-hover'}`} onClick={() => handleGameChange(gameData?.guess)}>Unmask The Star</Button>
            </div>

            <div className="flex flex-col overflow-hidden items-center justify-center mt-8 rounded-sm min-w-75 w-[80%] max-w-250 border-2 border-white">

                {quizData && (
                    <>
                        <div className="lb-row lb-header lb-row-quiz">
                            {quiz_headers.map((header) => (
                                <span key={header}>{header}</span>
                            ))}
                        </div>
                        {gameData?.quiz.map(({ username, score, total_questions, percentage, seconds, points }, i) => (
                            <div key={i} className="lb-row lb-body lb-row-quiz">
                                <span>{i+1}</span>
                                <span>{username == null ? 'Guest' : username}</span>
                                <span>{`${score}/${total_questions}`}</span>
                                <span>{`${percentage}%`}</span>
                                <span>{`${seconds}s`}</span>
                                <span>{points}</span>
                            </div>
                        ))}
                    </>
                )}

                {guessData && (
                    <>
                        <div className="lb-row lb-header lb-row-guess">
                            {guess_headers.map((header) => (
                                <span key={header}>{header}</span>
                            ))}
                        </div>

                        {gameData?.guess.map(({ username, is_correct, guess_count, mystery_player_name, seconds, points}, i) => (
                            <div key={i} className="lb-row lb-body lb-row-guess">
                                <span>{i+1}</span>
                                <span>{username == null ? 'Guest' : username}</span>
                                <span>{is_correct ? 'Won' : 'Lost'}</span>
                                <span>{guess_count}</span>
                                <span>{mystery_player_name}</span>
                                <span>{`${seconds}s`}</span>
                                <span>{points}</span>
                            </div>
                        ))}
                    </>
                )}
                
            </div>
       </div>
    )
}

const quiz_headers = ['Rank', 'User', 'Score', 'Percentage', 'Time', 'Points'];
const guess_headers = ['Rank', 'User', 'Result', 'Guesses', 'Mystery_Player', 'Time', 'Points']

