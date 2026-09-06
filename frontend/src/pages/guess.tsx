import { useState, useEffect, useRef } from "react"
import { useAuth } from "../contexts/authContext.tsx"
import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../components/ui/input-group.tsx"
import { Button } from "../components/ui/button.tsx"
import { Timer, formatTime } from "../utilities/timer.tsx"
import { Check, X, Clock } from "lucide-react";
import { Spinner } from "../components/ui/spinner.tsx"
import { RotateCcw } from "lucide-react";


type GuessGameInitial = {
  hint: string;
  players: string[];
}

type UserGuess = {
  guess: string;
  isCorrect: boolean | null;
}

const PERIODS = ['#1', '#2', '#3', '#4', '#5', '#6', '#7']

type GuessResponse = {
    isCorrect: boolean;
    nextHint: string | null;
    gameOver: boolean;
    playerName: string | null;
    points: number | null;
}
    

export function GuessGame() {
  const { token } = useAuth();

  const [resetKey, setResetKey] = useState(0);
  const [isResetting, setIsResetting] = useState(false);

  const [players, setPlayers] = useState<string[]>([]);
  const [hints, setHints] = useState<string[]>([]);
  const [mysteryPlayer, setMysteryPlayer] = useState<string>("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [guesses, setGuesses] = useState<UserGuess[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [hasWon, setHasWon] = useState(false);
  const [points, setPoints] = useState<number | null>(0);

  const [isFinished, setIsFinished] = useState(false);
  const seconds = Timer(isFinished, resetKey);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const guessCount = guesses.length;

  const suggestions = inputValue.trim() === ''
    ? []
    : players.filter((name) =>
        name.toLowerCase().includes(inputValue.toLowerCase())
      );

  function selectSuggestion(name: string) {
    setInputValue(name);
    setShowSuggestions(false);
    inputRef.current?.focus();
  }
              
  useEffect(() => {
      const controller = new AbortController();

      fetch("http://localhost:8000/api/guess", { signal: controller.signal })
      .then(response => {
          if (!response.ok) throw new Error (`Network request failed: ${response.status}`);
          return response.json();
      })
      .then((data: GuessGameInitial) => {
          console.log('data recieved', data);
          setPlayers(data.players);
          setHints((prev) => [...prev, data.hint]);
      })
      .catch((err) => {
            if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        setIsLoading(false);
        setIsResetting(false);
      });

      return () => controller.abort();
  }, [resetKey])

  const handleGuess = async () => {
    if (guesses.some(g => g.guess === inputValue)) return;

    const guessValue = inputValue;

    if (players.includes(guessValue) == false) return

    // Remove guess from list of players
    const updatePlayers = players.filter(player => player !== guessValue)
    setPlayers(updatePlayers)

    const attemptedGuesses = [...guesses, { guess: guessValue, isCorrect: null }];
    setInputValue('');

    try {
      const response = await fetch('http://localhost:8000/api/guess/submit', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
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

  function resetState() {
    setIsResetting(true); // trigger fade-out/animation immediately
    
    setTimeout(() => {
      setPlayers([]);
      setHints([]);
      setMysteryPlayer("");
      setIsLoading(true);
      setError(null);
      setGuesses([]);
      setInputValue('');
      setHasWon(false);
      setPoints(0);
      setIsFinished(false);
      setResetKey(k => k + 1);
    }, 500); // 500ms delay, adjust to taste
}

  if (isLoading) {
      return (
          <div className="w-full h-full flex items-center justify-center gap-3">
              <Spinner className="size-6"/>
              <p className="text-[24px]">Loading game...</p>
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
    <div className={`w-full h-full flex flex-col items-center justify-center p-6 gap-8 *:w-175 game-container ${isResetting ? 'fade-out' : 'fade-in'}`}>

        <div className="flex flex-col items-center gap-4">
            {/* Timer */}
            <div className="flex gap-2 justify-center *:text-[20px]">
                <p className="font-bold">Time:</p>
                <span className="text-gray-400">{formatTime(seconds)}</span>
            </div>
            
            {/* Search bar */}
            <div className="max-w-140 w-full flex grow justify-center items-center gap-2">
              <div className="relative w-full">
                <InputGroup className="border-tint-9 rounded-md">
                  <InputGroupInput
                    ref={inputRef}
                    placeholder="Enter a player name..."
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                    onKeyDown={handleKeyDown}
                    disabled={hasWon}
                    autoComplete="off"
                    className="font-mono placeholder:text-[#8a8f98] text-white"
                  />
                  <InputGroupAddon>
                    <Search className="text-[#8a8f98]" size={16} />
                  </InputGroupAddon>
                </InputGroup>

                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-shade-5 border border-tint-9 rounded-md overflow-hidden z-10 max-h-60 overflow-y-auto">
                    {suggestions.map((name) => (
                      <div
                        key={name}
                        onMouseDown={() => selectSuggestion(name)}
                        className="px-4 py-2 font-mono text-sm text-[#f5f6f7] cursor-pointer hover:bg-tint-9/20"
                      >
                        {name}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button
                onClick={handleGuess}
                disabled={hasWon}
                className="btn"
              >
                Guess
              </Button>

              <RotateCcw className="bg-shade-5 px-1 size-9 rounded-sm border border-base hover:bg-shade-9 hover:border-shade-1" onClick={resetState}/>
            </div>
        </div>
        

        {/* Box score */}
        <div className="border border-tint-9 rounded-md overflow-hidden">
          <div className="grid grid-cols-[64px_1.5fr_1fr] px-4 py-2.5 border-b border-[#262b31] bg-shade-5 *:font-mono *:tracking-widest *:uppercase *:text-[13px]">
            <span>Per</span>
            <span>Hint</span>
            <span>Guess</span>
          </div>

        
          {hints.map((hint, i) => {
            const g = guesses[i];
            return (
              <div
                key={i}
                className={`grid grid-cols-[64px_1.5fr_1fr] px-4 py-3 *:text-[16px] 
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

        {/* Result banner */}
          

         {isFinished && (
            hasWon ? (
              <div className="border border-tint-5 bg-tint-5/25 rounded-md px-5 py-4 text-center flex flex-col gap-1.5 items-center">
                
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-tint-9 uppercase">
                    Final
                  </p>

                  <p className="text-lg font-black text-[#f5f6f7] uppercase tracking-tight">
                      {mysteryPlayer}
                  </p>
                </div>
                
                <p className="font-mono text-sm text-tint-7 bg-shade-9 border border-tint-9 px-4 py-1 rounded-md w-fit">
                  Solved in {guessCount} guess{guessCount === 1 ? '' : 'es!'}
                </p>

                <div className="flex justify-center gap-4 mt-1">
                  <div className="flex items-center gap-2 *:text-[16px]">
                    <Clock size={18}/><span className="text-gray-400">{formatTime(seconds)}</span>
                  </div>
                  <span className="text-[16px]">Points: <span className="text-gray-400">{points}</span></span>
               </div>
               
               <button className="guess-play-again mt-1" onClick={resetState}>Play Again</button>
              </div>
            ) : (
              <div className="border border-tint-5 bg-tint-5/25 rounded-md px-5 py-4 text-center flex flex-col gap-2.5 items-center">
                <p className="text-lg font-black text-[#f5f6f7] uppercase mt-1">
                    Better Luck Next Time!
                </p>

                <p className="font-mono text-sm text-tint-7 bg-shade-9 border border-tint-9 px-4 py-1 rounded-md w-fit">
                  Today's mystery player was {mysteryPlayer}
                </p>

                <div className="flex justify-center gap-4">
                  <div className="flex items-center gap-2 *:text-[16px]">
                    <Clock size={18}/><span className="text-gray-400">{formatTime(seconds)}</span>
                  </div>
                  <span className="text-[16px]">Points: <span className="text-gray-400">{points}</span></span>
                </div>

                <button className="guess-play-again mt-2" onClick={resetState}>Play Again</button>

              </div>
            )
        )}
      </div>
  )
}