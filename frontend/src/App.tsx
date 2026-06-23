import { useState, useEffect } from 'react';
import { Quiz } from './games/quiz.tsx';
import { GuessGame } from './games/guess.tsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, } from "./components/ui/card";

function StartCard({ value, onCardClick}: { value: string, onCardClick: () => void }) {
  return (
    <Card className='w-1/2 h-32 flex justify-center items-center text-xl hover:bg-[oklch(0.27_0_0)] transition-colors' onClick={onCardClick}>
      {value}
    </Card>
  );
}

function BackCard({onCardClick}: {onCardClick: () => void}) {
  return (
    <div className='hover:bg-[oklch(0.27_0_0)]' onClick={onCardClick}>&#8592; Back</div>
  )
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

  if (activeGame === 'quiz') {
    return (
      <>
        <div className='flex flex-col gap-4 justify-center items-center'>
          <BackCard onCardClick={() => setActiveGame(null)}/>
          <Quiz />
        </div>
      </>
    );
  }

  if (activeGame === 'guess') {
    return (
      <>
        <div className='grid justify-center items-center'>
          <BackCard onCardClick={() => setActiveGame(null)}/>
          <GuessGame />
        </div>
      </>
    );
  }

  return (
    <>
    <div className='flex flex-col items-center gap-12 min-h-screen'>
      <h1 className='text-5xl mt-8'>Daily NBA</h1>
      <StartCard value='Quiz' onCardClick={() => setActiveGame('quiz')}/>
      <StartCard value='Guessing Game' onCardClick={() => setActiveGame('guess')}/>
    </div>
    </>
  );
}

export default App
