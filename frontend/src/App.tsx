import { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { Button } from './components/ui/button.tsx';
import { Sheet, SheetContent, SheetTrigger } from './components/ui/sheet.tsx';
import { Quiz } from './games/quiz.tsx';
import { GuessGame } from './games/guess.tsx';
import { Leaderboard } from './leaderboard.tsx';
import { Card } from "./components/ui/card";
import { BookCheckIcon, FileQuestionMarkIcon } from 'lucide-react';

function StartCard({ value, onCardClick}: { value: string, onCardClick: () => void }) {
  return (
    <Card className='game-card hover:bg-[oklch(0.27_0_0)]' onClick={onCardClick}>
      {value}
    </Card>
  );
}

// Save the current active game in localStorage
type Game = string | null;

function getInitialGame(): Game {
  const stored = localStorage.getItem('activeGame');
  return stored ? stored : null;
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
        <span className="text-[1.5rem] font-bold tracking-tight cursor-pointer transition nav-hover p-1" onClick={() => setActiveGame(null)}>
        🏀 Daily NBA
        </span>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-10 *:tracking-wide *:p-1 *:text-[1.3rem]">
          <span className='nav-hover' onClick={() => setActiveGame('quiz')}>Quiz</span>
          <span className='nav-hover' onClick={() => setActiveGame('guess')}>Guesser</span>
          <span className='nav-hover' onClick={() => setActiveGame('leaderboard')}>LeaderBoard</span>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost">
                <Menu className="size-7"/>
              </Button>
            </SheetTrigger>

            <SheetContent side="right" className='bg-shade-9'>
              <div className="mt-12 flex flex-col items-center gap-4 px-8">
                <span className='nav-hover mobile-nav' onClick={() => setActiveGame('quiz')}>Quiz</span>
                <span className='nav-hover mobile-nav' onClick={() => setActiveGame('guess')}>Guesser</span>
                <span className='nav-hover mobile-nav' onClick={() => setActiveGame('leaderboard')}>LeaderBoard</span>
              </div>
            </SheetContent>
          </Sheet>
        </div>
    </div>
    )
  }

  const isQuiz = activeGame === 'quiz';
  const isGuess = activeGame === 'guess';
  const isLeaderboard = activeGame === 'leaderboard';
  const isNull = activeGame === null; 

  const iconSize = 130;

  return (
    <>
      <div className='flex flex-col items-center min-h-screen bg-linear-to-r from-shade-9 to-black'>

        <NavBar />

        {isNull && (
          <div className='w-full flex flex-wrap justify-center mt-12 gap-12'>
            <Card className='game-card' onClick={() => setActiveGame('quiz')}>
              <div className='flex flex-col gap-4'>
                  <span className='game-name'>Quiz</span>
                  <span className='game-description'>Get as many question right fast as possible</span>
              </div>
              <span className='col-start-2 flex justify-center'><BookCheckIcon size={iconSize}/></span> 
            </Card>

            <Card className='game-card' onClick={() => setActiveGame('guess')}>
              <div className='flex flex-col gap-4'>
                  <span className='game-name'>Guesser</span>
                  <span className='game-description'>Can you guess the mystery player quickly</span>
              </div>
              <span className='col-start-2 flex justify-center'><FileQuestionMarkIcon size={iconSize}/></span> 
            </Card>
          </div>
        )}

        {isQuiz && <Quiz />}
        
        {isGuess && <GuessGame />}

        {isLeaderboard && <Leaderboard />}
        
      </div>
    </>
  );
}

export default App
