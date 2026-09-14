import { useAuth } from "../contexts/authContext.tsx"
import { Profile } from "./profile.tsx";
import { NavLink } from "react-router-dom";
import { Menu } from 'lucide-react';
import { Button } from '../components/ui/button.tsx';
import { Sheet, SheetContent, SheetTrigger } from '../components/ui/sheet.tsx';

export function NavBar() {
  const { isAuthenticated, logout } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-hover ${isActive ? 'nav-active-link' : 'link'}`;

  return (
    <div className='grid grid-cols-[2.5fr_1fr] items-center justify-items-center w-full gap-4 px-8 py-2 border-b border-white/10 *:w-full *:h-full'>
      {/* Desktop Menu */}
      <div className="flex gap-10">
        <NavLink to="/" end className={({ isActive }) => `nav-hover ${isActive ? 'nav-active-logo' : 'logo'}`}>
          🏀 SwishIQ
        </NavLink>
        <NavLink to="/quiz" className={linkClass}>Quiz</NavLink>
        <NavLink to="/guess" className={linkClass}>Guesser</NavLink>
        <NavLink to="/leaderboard" className={linkClass}>LeaderBoard</NavLink>
      </div>

      <div className='flex justify-end gap-10 *:nav-hover'>
        {isAuthenticated ? (
          <div className="flex gap-10">
             <NavLink to="/" onClick={logout} className="nav-hover link">Logout</NavLink>
            <Profile />
          </div>
           
        ): (
          <>
            <NavLink to="/login" className={linkClass}>Login</NavLink>
            <NavLink to="/signup" className={linkClass}>Sign Up</NavLink>
          </>
        )}
        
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
              <NavLink to="/quiz" className='nav-hover mobile-nav'>Quiz</NavLink>
              <NavLink to="/guess" className='nav-hover mobile-nav'>Guesser</NavLink>
              <NavLink to="/leaderboard" className='nav-hover mobile-nav'>LeaderBoard</NavLink>
            </div>
          </SheetContent>
        </Sheet>
      </div>
  </div>
  )
}
