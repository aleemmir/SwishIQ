import { useState, useId } from "react"
import { Search } from "lucide-react"
import {  
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea, } from "../components/ui/input-group"
import { Button } from "../components/ui/button.tsx"
import {
  Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow,
} from "../components/ui/table.tsx"
import { activePlayers } from "../data/players.ts"

type Player = {
  name: string;
}

const player: Player = {
  name: 'og annunoby'
}

type Hint = {
  label: string;
}

const hints: Hint[] = [
  { label: 'Player is a Champion'},
  { label: 'Averages 5.2 RPG'},
  { label: 'Averages 2.2 APG'},
  { label: '3PT% is 37.7%'},
  { label: 'Averages 13.3 PPG'},
  { label: 'Is 28 years old'},
  { label: 'Currently players for the knicks'},
]

type GuessItem = {
  guess: string | null;
  isCorrect: boolean | null;
}

export function GuessGame() {
  const [guesses, setGuesses] = useState<GuessItem[]>([]);
  const [inputValue, setInputValue] = useState('');

  const datalistId = useId();

  const guessCount = guesses.length;
  const hasWon = guesses.some(g => g.isCorrect);

  function handleGuess() {
    if (hasWon) return;

    const isCorrect = inputValue.trim().toLowerCase() === player.name.toLowerCase();
    setGuesses(prev => [
      ...prev,
      { guess: inputValue, isCorrect }
    ]);
    setInputValue('');
  }

  // Freeze hints so it will not keep revealing after player has won
  const visibleHints = hasWon ? hints.slice(0, guessCount) : hints.slice(0, guessCount + 1)

  function getGuessCellStyle(guess: GuessItem): string {
    if (!guess) return '';
    return guess.isCorrect ? 'bg-green-500' : 'bg-red-500';
  }

  return (
    <div  className="flex justify-center flex-col max-w-2xl">

      <div className="flex gap-3 mt-4">
        <InputGroup>
          <InputGroupInput 
          placeholder="Search..."
          list={datalistId}
          onChange={(e) => setInputValue(e.target.value)}
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <InputGroupButton variant="default" onClick={handleGuess}>Confirm</InputGroupButton>

      <datalist id={datalistId}>
        {activePlayers.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      </div>

      <Table className="mt-12">
        <TableHeader>
          <TableRow>
            <TableHead className="">Hint</TableHead>
            <TableHead className="">Guess</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleHints.map((hint, i) => {
            const g = guesses[i];
            const className = getGuessCellStyle(g);
            return (
              <TableRow key={i}>
                <TableCell>{hint.label}</TableCell>
                <TableCell className={className}>
                  {g ? g.guess : ''}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {hasWon && <h1 className="mt-20">Congratulations! The mystery player is {player.name}!</h1>}
    </div>
  )
}