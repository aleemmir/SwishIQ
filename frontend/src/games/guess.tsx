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
const PERIODS = ['Q1', 'Q2', 'Q3', 'Q4', 'OT1', 'OT2', 'OT3']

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

  function handleGuess() {
    if (hasWon || !inputValue.trim()) return;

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
    <div className="w-full h-full flex flex-col items-center p-6 *:w-125">

        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="game-title">
            Guess The Player
          </h1>
        </div>

        {/* Search bar */}
        <div className="flex items-center gap-2 mb-8">
          <InputGroup className="border-[#262b31] rounded-md">
            <InputGroupInput
              ref={inputRef}
              placeholder="Enter a player name..."
              list={datalistId}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={hasWon}
              className="font-mono text-sm placeholder:text-[#8a8f98] text-[#f5f6f7]"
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

        {/* Box score */}
        <div className="border border-tint-9 rounded-md overflow-hidden bg-[#14171b]">
          <div className="grid grid-cols-[64px_1fr_1fr] px-4 py-2.5 border-b border-[#262b31] bg-shade-5 *:font-mono *:tracking-widest *:uppercase *:text-[11px]">
            <span>Per</span>
            <span>Hint</span>
            <span>Guess</span>
          </div>

          {visibleHints.map((hint, i) => {
            const g = guesses[i];
            return (
              <div
                key={i}
                className="grid grid-cols-[64px_1fr_1fr] px-4 py-3 bg-shade-9 border-b border-[#262b31] last:border-b-0 items-center"
              >
                <span className="font-mono text-xs font-bold text-tint-9">
                  {PERIODS[i] ?? `OT${i - 3}`}
                </span>

                <span className="font-mono text-sm text-[#f5f6f7]">
                  {hint.label}
                </span>
                
                {g ? (
                  <span
                    className={`w-fit px-2 py-1 text-xs font-semibold ${
                      g.isCorrect
                        ? 'bg-[#2f7d5c]/15 text-[#5fc99a] border border-[#2f7d5c]/40'
                        : 'bg-[#b3432f]/15 text-[#e08872] border border-[#b3432f]/40'
                    }`}
                  >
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
          <div className="mt-6 border border-[#d4a72c]/40 bg-[#d4a72c]/10 rounded-md px-5 py-4 text-center">
            <p className="font-mono text-[10px] tracking-[0.25em] text-[#d4a72c] uppercase mb-1">
              Final
            </p>
            <p className="text-lg font-black text-[#f5f6f7] uppercase tracking-tight">
              {player.name}
            </p>
            <p className="font-mono text-xs text-[#8a8f98] mt-1">
              Solved in {guessCount} guess{guessCount === 1 ? '' : 'es'}
            </p>
          </div>
        )}
      </div>
  )
}