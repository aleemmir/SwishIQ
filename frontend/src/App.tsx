import { useAuth } from './contexts/authContext.tsx';
import { Routes, Route } from 'react-router-dom';
import { NavBar } from './pages/navbar.tsx';
import { Home } from './pages/home.tsx';
import { Quiz } from './pages/quiz.tsx';
import { GuessGame } from './pages/guess.tsx';
import { Leaderboard } from './pages/leaderboard.tsx';
import { LoginPage } from './pages/login.tsx';
import { SignupPage } from './pages/signup.tsx';

function AuthGate({ children }: { children: React.ReactNode }) {
  const { isLoading } = useAuth();
  // Add navbar skeleton later
  if (isLoading) return <div className='min-h-screen w-full'></div>
  return <>{children}</>
}

function App() {
  return (
    <div className='flex flex-col items-center min-h-screen bg-linear-to-r from-shade-9 to-black'>
      <AuthGate>
        <NavBar />
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/quiz' element={<Quiz />} />
          <Route path='/guess' element={<GuessGame />} />
          <Route path='/leaderboard' element={<Leaderboard />} />
          <Route path='/login' element={<LoginPage />} />
          <Route path='/signup' element={<SignupPage />} />
        </Routes>
      </AuthGate>
    </div>
  );
}

export default App
