import { useState, useEffect, useRef, useId } from "react"
import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../components/ui/input-group"
import { Button } from "../components/ui/button.tsx"
import { Timer, formatTime } from "../utilities/timer.tsx"
import { Check, X, Clock } from "lucide-react";


type GuessGameInitial = {
  hint: string;
  players: string[];
}

type UserGuess = {
  guess: string;
  isCorrect: boolean | null;
}

const PERIODS = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7']

type GuessResponse = {
    isCorrect: boolean;
    nextHint: string | null;
    gameOver: boolean;
    playerName: string | null;
    points: number | null;
}
    

export function GuessGame() {
  const [activePlayers, setActivePlayers] = useState<string[]>([]);
  const [hints, setHints] = useState<string[]>([]);
  const [mysteryPlayer, setMysteryPlayer] = useState<string>("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [guesses, setGuesses] = useState<UserGuess[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [hasWon, setHasWon] = useState(false);
  const [points, setPoints] = useState<number | null>(0);

  const [isFinished, setIsFinished] = useState(false);
  const seconds = Timer(isFinished);

  const datalistId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const guessCount = guesses.length;
              
  useEffect(() => {
      const controller = new AbortController();

      fetch("http://localhost:8000/api/guess", { signal: controller.signal })
      .then(response => {
          if (!response.ok) throw new Error (`Network request failed: ${response.status}`);
          return response.json();
      })
      .then((data: GuessGameInitial) => {
          console.log('data recieved', data);
          setActivePlayers(data.players);
          setHints((prev) => [...prev, data.hint]);
      })
      .catch((err) => {
            if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => setIsLoading(false));

      return () => controller.abort();
  }, [])

  const handleGuess = async () => {
    if (guesses.some(g => g.guess === inputValue)) return;

    const guessValue = inputValue;
    const attemptedGuesses = [...guesses, { guess: guessValue, isCorrect: null }];
    setInputValue('');

    try {
      const response = await fetch('http://localhost:8000/api/guess/submit', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify({ guesses: attemptedGuesses, seconds })
      });
      const result: GuessResponse = await response.json();

      setGuesses(prev => [...prev, { guess: inputValue, isCorrect: result.isCorrect }]);

      if (result.nextHint) {
        setHints(prev => [...prev, result.nextHint as string])
      }

      if (result.gameOver) {
        setIsFinished(true);
        setHasWon(result.isCorrect)
        setPoints(result.points)
        if (result.playerName) setMysteryPlayer(result.playerName)
      }
  
    } catch (error) {
        console.error('Failed to submit quiz:', error);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleGuess();
  }

  if (isLoading) {
      return (
          <div className="quiz-error">
              <p className="text-gray-400 text-lg">Loading guessing game...</p>
          </div>
      );
  }

  if (error) {
      return (
          <div className="quiz-error">
              <p className="text-red-500 text-lg">Failed to load guessing game: {error}</p>
          </div>
      );
  }

  return (
    <div className="w-full h-full flex flex-col items-center p-6 gap-15 mt-4 *:w-175">

        <div className="flex flex-col items-center gap-4">
            {/* Timer */}
            <div className="flex gap-2 justify-center *:text-[20px]">
                <p className="font-bold">Time:</p>
                <span className="text-gray-400">{formatTime(seconds)}</span>
            </div>
            
            {/* Search bar */}
            <div className="max-w-140 w-full flex grow justify-center items-center gap-2">
              <InputGroup className="border-tint-9 rounded-md">
                <InputGroupInput
                  ref={inputRef}
                  placeholder="Enter a player name..."
                  list={datalistId}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={hasWon}
                  className="font-mono placeholder:text-[#8a8f98] text-[#f5f6f7]"
                />
                <InputGroupAddon>
                  <Search className="text-[#8a8f98]" size={16} />
                </InputGroupAddon>
              </InputGroup>
              
              <Button
                onClick={handleGuess}
                disabled={hasWon}
                className="btn"
              >
                Guess
              </Button>

              <datalist id={datalistId}>
                {activePlayers.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>
        </div>
        

        {/* Box score */}
        <div className="border border-tint-9 rounded-md overflow-hidden">
          <div className="grid grid-cols-[64px_1fr_1fr] px-4 py-2.5 border-b border-[#262b31] bg-shade-5 *:font-mono *:tracking-widest *:uppercase *:text-[13px]">
            <span>Per</span>
            <span>Hint</span>
            <span>Guess</span>
          </div>

        
          {hints.map((hint, i) => {
            const g = guesses[i];
            return (
              <div
                key={i}
                className={`grid grid-cols-[64px_1fr_1fr] px-4 py-3 *:text-[16px] 
                  ${(g === undefined ? 'bg-shade-9' : g.isCorrect ? 'bg-green-800/50 border border-green-300/30 ': 'bg-red-950/80 border border-red-300/30')} last:border-b-0 items-center`}
              >
                <span className="font-mono text-xs font-bold text-tint-9">
                  {PERIODS[i]}
                </span>

                <span className="font-mono text-sm text-[#f5f6f7]">
                  {hint}
                </span>
                
                {g ? (
                  <span className={`w-fit flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${g.isCorrect ? 'right' : 'wrong'}`}>
                      {g.isCorrect ? <Check size={14} /> : <X size={14} />}
                      {g.guess}
                  </span>
                ) : (
                  <span className="font-mono text-sm text-[#4a4f57]">—</span>
                )}
              </div>
            );
          })}
          
        </div>

        {/* Win banner */}
        {hasWon && (
          <div className="border border-tint-5 bg-tint-5/25 rounded-md px-5 py-4 text-center flex flex-col items-center">
            <p className="font-mono text-[10px] tracking-[0.25em] text-tint-9 uppercase">
              Final
            </p>
            <p className="text-lg font-black text-[#f5f6f7] uppercase tracking-tight">
                {mysteryPlayer}
            </p>
            <p className="font-mono text-sm text-tint-7 mt-2 bg-shade-9 border border-tint-9 px-4 py-1 rounded-md w-fit">
              Solved in {guessCount} guess{guessCount === 1 ? '' : 'es!'}
            </p>

            <div className="flex justify-center gap-4 mt-4">
              <div className="flex items-center gap-2 *:text-[16px]">
                <Clock size={18}/><span className="text-gray-400">{formatTime(seconds)}</span>
              </div>
              <span className="text-[16px]">Points: <span className="text-gray-400">{points}</span></span>
            </div>
          </div>
        )}
      </div>
  )
}


/* 
Hints:

I am {is active}
I am a {postion}
I am {height} tall
I made by debut in {year}
I have {count} all star appearances
I {college}
I have played for {teams}
*/
