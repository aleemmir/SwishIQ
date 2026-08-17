import { useState } from "react"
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
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"

export function Login({ switchToSignup }: { switchToSignup: () => void}) {
    return (
        <Card className="w-105 mt-20 auth-card">
            <CardHeader className="auth-mt">
                <CardTitle className="text-white text-[16px]">Login to your account</CardTitle>
                <CardDescription>
                Enter Your username and password below to login to your account
                </CardDescription>
                <CardAction>
                    <div className="bg-tint-9/70 border border-tint-9 rounded-md">
                        <Button variant="link" className="text-shade-7 p-1" onClick={switchToSignup}>Sign Up</Button>
                    </div>
                </CardAction>
            </CardHeader>
            <CardContent>
                <form className="flex flex-col gap-6 auth-mt">
                    <div className="grid gap-2">
                    <Label htmlFor="email" className="auth-label">Username*</Label>
                    <Input placeholder="Enter Username" className="auth-input" required />
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="password" className="auth-label">Password*</Label>
                            <a
                                href="#"
                                className="ml-auto text-sm underline-offset-4 hover:underline"
                            >
                                Forgot your password?
                            </a>
                        </div>
                        


                        <Input type="password" placeholder="Enter Password" className="auth-input" required />
                    </div>
                </form>
            </CardContent>
            <CardFooter className="flex-col gap-2 bg-shade-9 auth-mt">
                <Button type="submit" className="w-full auth-btn">
                Login
                </Button>
            </CardFooter>
        </Card>
    )
}



