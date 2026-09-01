import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card"
import { InputGroup, InputGroupAddon  } from "../components/ui/input-group"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { NavLink } from "react-router-dom"
import { Eye } from "lucide-react"

type AuthTokens = {
    access_token: string
    refresh_token: string
    token_type: string
}

export function Login() {
    const navigate = useNavigate();

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const toggleShowPassword = () => {
        setShowPassword((prev) => !prev)
    };

    const handleUsername = (event: React.ChangeEvent<HTMLInputElement>) => {
        setUsername(event.target.value)
    };

    const handlePassword = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPassword(event.target.value)
    };

    async function handleSubmit() {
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
                <CardHeader className="auth-mt">
                    <CardTitle className="text-white text-[16px]">Login to your account</CardTitle>
                    <CardDescription>
                    Enter Your username and password below to login to your account
                    </CardDescription>
                    <CardAction>
                        <div className="bg-tint-9/70 border border-tint-9 rounded-md">
                            <NavLink to="/signup">
                                <Button variant="link" className="text-shade-7 p-1">Sign Up</Button>
                            </NavLink>
                        </div>
                    </CardAction>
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
                    </div>        
                </CardContent>
                <CardFooter className="flex-col gap-2 bg-shade-9 auth-mt">
                    <Button type="submit" className="w-full auth-btn" onClick={handleSubmit}>
                    Login
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}



