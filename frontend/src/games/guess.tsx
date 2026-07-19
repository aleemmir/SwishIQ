import { useState, useRef, useId } from "react"
import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../components/ui/input-group"
import { Button } from "../components/ui/button.tsx"
import { activePlayers } from "../data/players.ts"
import { Timer, formatTime } from "../utilities/timer.tsx"
import { Check, X, Clock } from "lucide-react";

type Player = {
  name: string;
}

const player: Player = {
  name: 'og anunoby'
}

type Hint = {
  label: string;
}

const hints: Hint[] = [
  { label: 'Player is a Champion' },
  { label: 'Averages 5.2 RPG' },
  { label: 'Averages 2.2 APG' },
  { label: '3PT% is 37.7%' },
  { label: 'Averages 13.3 PPG' },
  { label: 'Is 28 years old' },
  { label: 'Currently plays for the Knicks' },
]

// Maps hint index -> period label. Regulation is 4 quarters;
// anything past that goes to overtime, same as a real game.
const PERIODS = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7']

type GuessItem = {
  guess: string | null;
  isCorrect: boolean | null;
}

export function GuessGame() {
  const [guesses, setGuesses] = useState<GuessItem[]>([]);
  const [inputValue, setInputValue] = useState('');

  const [isFinished, setIsFinished] = useState(false);
  const seconds = Timer(isFinished);

  const datalistId = useId();
  const guessCount = guesses.length;
  const hasWon = guesses.some(g => g.isCorrect);
  const inputRef = useRef<HTMLInputElement>(null);

  const weight = 50;
  const points = seconds >= 300 ? 
                  Math.round((weight * (9 -  guessCount) / 8)) : 
                  Math.round((weight * (300 - seconds) / 300) * (weight * (9 -  guessCount) / 8));

  console.log(activePlayers);

  function handleGuess() {
    if (hasWon || !inputValue.trim()) return;
    if (guesses.some(g => g.guess === inputValue)) return;

    const isCorrect = inputValue.trim().toLowerCase() === player.name.toLowerCase();
    setGuesses(prev => [...prev, { guess: inputValue, isCorrect }]);
    setInputValue('');
    if (inputRef.current) inputRef.current.value = '';

    if (isCorrect) setIsFinished(true);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleGuess();
  }

  const visibleHints = hasWon ? hints.slice(0, guessCount) : hints.slice(0, guessCount + 1)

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

          {visibleHints.map((hint, i) => {
            const g = guesses[i];
            return (
              <div
                key={i}
                className={`grid grid-cols-[64px_1fr_1fr] px-4 py-3 *:text-[16px] 
                  ${(g === undefined ? 'bg-shade-9' : g.isCorrect ? 'bg-green-800/50 border border-green-300/30 ': 'bg-red-950/80 border border-red-300/30')} last:border-b-0 items-center`}
              >
                <span className="font-mono text-xs font-bold text-tint-9">
                  {PERIODS[i] ?? `OT${i - 3}`}
                </span>

                <span className="font-mono text-sm text-[#f5f6f7]">
                  {hint.label}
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
              {player.name}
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