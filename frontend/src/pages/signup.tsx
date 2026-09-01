import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "../components/ui/card"
import { InputGroup, InputGroupAddon  } from "../components/ui/input-group"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Eye } from "lucide-react"

type Signup = {
    username: string;
    password: string
}

type NewUser = {
    id: number
    username: string
}

type AuthTokens = {
    access_token: string
    refresh_token: string
    token_type: string
}

export function Signup() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const toggleShowPassword = () => {
        setShowPassword((prev) => !prev)
    };

    const toggleShowConfirmPassword = () => {
        setShowConfirmPassword((prev) => !prev)
    };

    const handleUsername = (event: React.ChangeEvent<HTMLInputElement>) => {
        setUsername(event.target.value)
    };

    const handlePassword = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPassword(event.target.value)
    };

    const handleConfirmPassword = (event: React.ChangeEvent<HTMLInputElement>) => {
        setConfirmPassword(event.target.value)
    };

    async function handleSubmit() {
        if (password !== confirmPassword) {
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username: username, password: password })
            });
            const result: NewUser = await response.json();
            console.log(result)
            loginUser();
        } catch (error) {
            console.error('Failed to register:', error);
        }
    }

    // If sign in is successful I will login the user
    async function loginUser() {
        if (username.trim() === "" || password.trim() === "")
            return

        try {
            const response = await fetch('http://localhost:8000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username: username, password: password })
            });
            const result: AuthTokens = await response.json();
            console.log(result)
            navigate("/", { replace: true });
        } catch (error) {
            console.error('Failed to register:', error);
        }
    }

    return (
        <Card className="w-105 mt-20 auth-card">
            <form className="flex flex-col gap-4">
                <CardHeader className="flex flex-col items-center justify-center auth-mt *:text-center">
                    <div className="text-[1.6rem] tracking-wide font-extrabold">Create Your Account</div>
                    <CardDescription className="tracking-tighter text-[13px]">
                    Create an account to save and view yout results
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-6 auth-mt">
                        <div className="grid gap-2">
                            <Label htmlFor="email" className="auth-label">Username*</Label>
                            <InputGroup className="flex gap-2">
                                <Input placeholder="Enter Username" className="auth-input" value={username} onChange={handleUsername} required />
                                <InputGroupAddon align="inline-end">
                                    <Eye className="show-password invisible" />
                                </InputGroupAddon>
                            </InputGroup>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password" className="auth-label">Password*</Label>
                            <InputGroup className="flex gap-2">
                                <Input type={showPassword ? 'text' : 'password'} placeholder="Enter Password" className="auth-input" value={password} onChange={handlePassword} required />
                                <InputGroupAddon align="inline-end">
                                    <Eye onClick={toggleShowPassword} className="show-password" />
                                </InputGroupAddon>
                            </InputGroup>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password" className="auth-label">Confirm Password*</Label>
                            <InputGroup className="flex gap-2">
                                <Input type={showConfirmPassword ? 'text' : 'password'} placeholder="Enter Password" className="auth-input" value={confirmPassword} onChange={handleConfirmPassword} required />
                                <InputGroupAddon align="inline-end">
                                    <Eye onClick={toggleShowConfirmPassword} className="show-password" />
                                </InputGroupAddon>
                            </InputGroup>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex-col gap-2 bg-shade-9 auth-mt">
                    <Button type="submit" onClick={handleSubmit} className="w-full auth-btn">
                    Sign Up
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}


