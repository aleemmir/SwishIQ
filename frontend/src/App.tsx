import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { NavBar } from './pages/navbar.tsx';
import { Home } from './pages/home.tsx';
import { Quiz } from './pages/quiz.tsx';
import { GuessGame } from './pages/guess.tsx';
import { Leaderboard } from './leaderboard.tsx';
import { Login } from './pages/login.tsx';
import { Signup } from './pages/signup.tsx';

function App() {
  return (
    <BrowserRouter>
      <div className='flex flex-col items-center min-h-screen bg-linear-to-r from-shade-9 to-black'>
        <NavBar />
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/quiz' element={<Quiz />} />
          <Route path='/guess' element={<GuessGame />} />
          <Route path='/leaderboard' element={<Leaderboard />} />
          <Route path='/login' element={<Login />} />
          <Route path='/signup' element={<Signup />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App
