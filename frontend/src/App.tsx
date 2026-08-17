import { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';
import { Button } from './components/ui/button.tsx';
import { Sheet, SheetContent, SheetTrigger } from './components/ui/sheet.tsx';
import { Quiz } from './games/quiz.tsx';
import { GuessGame } from './games/guess.tsx';
import { Leaderboard } from './leaderboard.tsx';
import { Signup } from './auth/signup.tsx';
import { Login } from './auth/login.tsx';
import { Card } from "./components/ui/card";
import { BookCheckIcon, FileQuestionMarkIcon } from 'lucide-react';

// Save the current active game in localStorage
type Game = string | null;

function getInitialGame(): Game {
  const stored = sessionStorage.getItem('activeGame');
  return stored ? stored : null;
}

function App() {
  const [activeGame, setActiveGame] = useState<Game>(getInitialGame);

  useEffect(() => {
    if (activeGame) {
      sessionStorage.setItem('activeGame', activeGame);
    } else {
      sessionStorage.removeItem('activeGame');
    }
  }, [activeGame])

  function NavBar() {
    return (
      <div className='grid grid-cols-[2.5fr_1fr] items-center justify-items-center w-full gap-4 px-8 py-2 border-b border-white/10 *:w-full *:h-full'>
        {/* Desktop Menu */}
        <div className="flex gap-10">
          <span className={`nav-hover ${activeGame === null ? 'nav-active-logo' : 'logo'}`} 
          onClick={() => setActiveGame(null)}>
            🏀 Daily NBA
          </span>

          <span className={`nav-hover ${activeGame === 'quiz' ? 'nav-active-link' : 'link'}`} 
          onClick={() => setActiveGame('quiz')}>
            Quiz
          </span>

          <span className={`nav-hover ${activeGame === 'guess' ? 'nav-active-link' : 'link'}`} 
          onClick={() => setActiveGame('guess')}>
            Guesser
          </span>

          <span className={`nav-hover ${activeGame === 'leaderboard' ? 'nav-active-link' : 'link'}`} 
          onClick={() => setActiveGame('leaderboard')}>
            LeaderBoard
          </span>
        </div>

        <div className='flex justify-end gap-10 *:nav-hover'>
          <span className={`nav-hover ${activeGame === 'login' ? 'nav-active-link' : 'link'}`}
          onClick={() => setActiveGame('login')}>
            Login
          </span>

          <span className={`nav-hover ${activeGame === 'signup' ? 'nav-active-link' : 'link'}`}
          onClick={() => setActiveGame('signup')}>
            Sign Up
          </span>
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

  const isNull = activeGame === null; 
  const isQuiz = activeGame === 'quiz';
  const isGuess = activeGame === 'guess';
  const isLeaderboard = activeGame === 'leaderboard';
  const isLogin = activeGame === 'login';
  const isSignup = activeGame === 'signup';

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

        {isLogin && <Login switchToSignup={() => setActiveGame('signup')}/>}

        {isSignup && <Signup />}
        
      </div>
    </>
  );
}

export default App
