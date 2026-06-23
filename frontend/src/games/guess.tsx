import { useState } from "react"
import { Search } from "lucide-react"
import {  
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea, } from "../components/ui/input-group"
import { Button } from "../components/ui/button.tsx"

type Hints = {
  active: boolean; 
  chamption: boolean;
  rebounds: string; 
  assists: string; 
  threePointPercentage: string; 
  points: string; 
  age: string;
  team: string;
}

type Player = {
  name: string;
  hints: Hints;
  guesses: string[];
  isCorrect: boolean | null;
}

const guessPlayer: Player = {
  name: 'og annunoby',
  hints: { active: true, 
           chamption: true, 
           rebounds: '5.2', 
           assists: '2.2', 
           threePointPercentage: '37.7', 
           points: '13.3', 
           age: '28', 
           team: 'Knicks'},
  guesses: [],
  isCorrect: null,
}

export function GuessGame() {
  const [guess, setGuess] = useState<string[]>(guessPlayer.guesses);
  const [guessCount, setGuessCount] = useState(0);
  const [inputValue, setInputValue] = useState('');

  function handleGuess() {
    setGuess(guess => [...guess, inputValue]);
  }

  return (
    <div  className="flex justify-center flex-col">
      <div className="flex gap-3 mt-4">
        <InputGroup className="max-w-xs">
          <InputGroupInput 
          placeholder="Search..."
          onChange={(e) => setInputValue(e.target.value)}
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <InputGroupButton variant="default" onClick={handleGuess}>Confirm</InputGroupButton>
      </div>
    </div>
  )
}