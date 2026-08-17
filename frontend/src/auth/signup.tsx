import { useState } from "react"
import { Button } from "../components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"

export function Signup() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [matching, setMatching] = useState<boolean | null>(null);
     const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false); 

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
        setError(null);
 
        if (password !== confirmPassword) {
            setMatching(false);
            return;
        }
        setMatching(true);
 
        setIsSubmitting(true);
    }

    return (
        <Card className="w-105 mt-20 auth-card">
                <CardHeader className="flex flex-col items-center justify-center auth-mt *:text-center">
                    <div className="text-[1.6rem] tracking-wide font-extrabold">Create Your Account</div>
                    <CardDescription className="tracking-tighter text-[13px]">
                    Create an account to save and view yout results
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="flex flex-col gap-6 auth-mt">
                        <div className="grid gap-2">
                        <Label htmlFor="email" className="auth-label">Username*</Label>
                        <Input placeholder="Enter Username" className="auth-input" value={username} onChange={handleUsername} required />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password" className="auth-label">Password*</Label>
                            <Input type="password" placeholder="Enter Password" className="auth-input" value={password} onChange={handlePassword} required />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password" className="auth-label">Confirm Password*</Label>
                            <Input type="password"placeholder="Enter Password" className="auth-input" value={confirmPassword} onChange={handleConfirmPassword} required />
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="flex-col gap-2 bg-shade-9 auth-mt">
                    <Button type="submit" onClick={handleSubmit} className="w-full auth-btn">
                    Sign Up
                    </Button>
                </CardFooter>
            
        </Card>
    )
}


