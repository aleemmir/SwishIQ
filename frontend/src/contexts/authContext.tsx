import { createContext, useState, useContext, useEffect, useRef } from 'react';
import { jwtDecode } from 'jwt-decode';


type User = {
  id: number;
  username: string
}

type AuthContextType = {
  user: User | null;
  token: string | null;
  tokenExp: number | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

type TokenResponse = {
    access_token: string;
    token_type: string;
}

const AuthContext = createContext<AuthContextType | null>(null);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [tokenExp, setTokenExp] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshPromiseRef = useRef<Promise<void> | null>(null);

  // Get token expiry
  function getTokenExpiry(token: string) {
    const decodedToken = jwtDecode(token);
    return decodedToken.exp ?? null;
  }

  // set login
  function login(newToken: string, newUser: User) {
      setToken(newToken);
      setTokenExp(getTokenExpiry(newToken));
      setUser(newUser);
  };

  // set logout
  async function logout() {
    try {
      await fetch('http://localhost:8000/api/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } finally {
        setToken(null);
        setTokenExp(null);
        setUser(null);
    }
  }

  // Fetch the current user to get their username
  async function fetchCurrentUser(access_token: string) {
    const response = await fetch('http://localhost:8000/api/profile', {
      headers: { Authorization: `Bearer ${access_token}`}
    });
    if (!response.ok) return null;
  
    return response.json();
  } 

  // refresh the user
  async function refreshUser() {
  if (refreshPromiseRef.current) {
    return refreshPromiseRef.current;
  }

  const promise = (async () => {
    try {
      const response = await fetch('http://localhost:8000/api/refresh', {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        setToken(null);
        setTokenExp(null);
        setUser(null);
        return;
      }

      const data: TokenResponse = await response.json();
      const newToken = data.access_token;
      setToken(newToken);
      setTokenExp(getTokenExpiry(newToken));

      const currentUser = await fetchCurrentUser(newToken);
      if (currentUser) {
        setUser(currentUser);
      }
    } catch {
      setToken(null);
      setTokenExp(null);
      setUser(null);
    } finally {
      refreshPromiseRef.current = null;
    }
  })();

  refreshPromiseRef.current = promise;
  return promise;
}


  useEffect(() => {
      const restoreSession = async () => {
          try {
              await refreshUser();
          } finally {
              setIsLoading(false);
          }
      };

      restoreSession();
  }, []);

  const isAuthenticated = token !== null

  const value: AuthContextType = {
    user, token, tokenExp, isAuthenticated, isLoading, login, refreshUser, logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
}

export { AuthProvider, useAuth }