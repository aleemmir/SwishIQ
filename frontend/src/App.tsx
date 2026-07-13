import { useState, useEffect } from 'react';
import { Quiz } from './games/quiz.tsx';
import { GuessGame } from './games/guess.tsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, } from "./components/ui/card";
import { BookCheckIcon, FileQuestionMarkIcon } from 'lucide-react';

function StartCard({ value, onCardClick}: { value: string, onCardClick: () => void }) {
  return (
    <Card className='game-card hover:bg-[oklch(0.27_0_0)]' onClick={onCardClick}>
      {value}
    </Card>
  );
}


// Save the current active game in localStorage
type Game = 'quiz' | 'guess' | null;

function getInitialGame(): Game {
  const stored = localStorage.getItem('activeGame');
  return stored === 'quiz' || stored === 'guess' ? stored : null;
}

function App() {
  const [activeGame, setActiveGame] = useState<Game>(getInitialGame);

  useEffect(() => {
    if (activeGame) {
      localStorage.setItem('activeGame', activeGame);
    } else {
      localStorage.removeItem('activeGame');
    }
  }, [activeGame])

  function NavBar() {
    return (
      <div className='flex items-center justify-between w-full gap-8 px-8 py-4 border-b border-white/10'>
        <span className="text-lg font-bold tracking-tight cursor-pointer transition hover:bg-[oklch(0.27_0_0)] p-1" onClick={() => setActiveGame(null)}>
        🏀 Daily NBA
        </span>
        <div className="flex gap-10 *:tracking-wide *:p-1 *:transition *:hover:bg-[oklch(0.27_0_0)]">
          <span onClick={() => setActiveGame(null)}>Home</span>
          <span onClick={() => setActiveGame('quiz')}>Quiz</span>
          <span onClick={() => setActiveGame('guess')}>Guessing Game</span>
        </div>
    </div>
    )
  }

  const isQuiz = activeGame === 'quiz';
  const isGuess = activeGame === 'guess';
  const isNull = activeGame === null; 

  return (
    <>
      <div className='flex flex-col items-center min-h-screen bg-linear-to-r from-shade-9 to-black'>

        <NavBar />

        {isNull && (
          <div className='w-full flex flex-wrap justify-center mt-12 gap-8'>
            <Card className='game-card' onClick={() => setActiveGame('quiz')}>
              <div className='flex flex-col gap-4'>
                  <span className='col-span-1 text-3xl font-bold'>Quiz</span>
                  <span className='col-start-1 w-[90%]'>Get as many question right fast as possible</span>
              </div>
              <span className='col-start-2 flex justify-center'><BookCheckIcon size={90}/></span> 
            </Card>

            <Card className='game-card hover:bg-gray-300' onClick={() => setActiveGame('guess')}>
              <div className='flex flex-col gap-4'>
                  <span className='col-span-1 text-3xl font-bold'>Guesser</span>
                  <span className='col-start-1'>Guess the myster player in as few attempts possible</span>
              </div>
              <span className='col-start-2 flex justify-center'><FileQuestionMarkIcon size={90}/></span> 
            </Card>
          </div>
        )}

        {isQuiz && <Quiz />}
        
        {isGuess && <GuessGame />}
        
      </div>
    </>
  );
}

export default App
