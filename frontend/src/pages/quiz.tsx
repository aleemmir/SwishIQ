import { useEffect, useState,  } from "react"
import { Button } from "../components/ui/button.tsx";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group.tsx";
import { Label } from "../components/ui/label.tsx";
import { Card } from "../components/ui/card.tsx";
import { Timer, formatTime } from "../utilities/timer.tsx";
import { Check, X, Clock } from "lucide-react";
import { Spinner } from "../components/ui/spinner.tsx";
import { RotateCcw } from "lucide-react";
import { useAuth } from "../contexts/authContext.tsx";

type Question = {
    id: string;
    description: string;
    answers: string[];
    selectedAnswer: string | null;
    correctAnswer: string | null;
    isCorrect: boolean | null;
}

type UserAnswer = {
    id: string;
    selectedAnswer: string;
}

type QuizPublic = {
    questions: Question[]
    userAnswers: UserAnswer[]
    sessionId: string
}

export function Quiz() {
    const { token } = useAuth();

    const [resetKey, setResetKey] = useState(0);
    const [sessionId, setSessionId] = useState<string>("");

    const [questions, setQuestions] = useState<Question[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [current, setCurrent] = useState(0);
    const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([])
    const [disableSubmitBtn, setDisableSubmitBtn] = useState(true);

    const [isFinished, setIsFinished] = useState(false);
    const seconds = Timer(isFinished, resetKey);

    const [score, setScore] = useState(0);
    const [points, setPoints] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        fetch("http://localhost:8000/api/quiz", { signal: controller.signal })
        .then(response => {
            if (!response.ok) throw new Error (`Network request failed: ${response.status}`);
            return response.json();
        })
        .then((data: QuizPublic) => {
            const questionInfo = data.questions.map((q) => ({
                ...q,
                selectedAnswer: null,
                correctAnswer: null,
                isCorrect: null,
            }))
            console.log('data recieved', data);
            setQuestions(questionInfo)
            setUserAnswers(data.userAnswers)
            setSessionId(data.sessionId) 
        })
        .catch((err) => {
            if (err.name !== "AbortError") setError(err.message);
        })
        .finally(() => setIsLoading(false));

        return () => controller.abort();
    }, [resetKey])

    const activeQuestions = (!isFinished) ? questions.slice(current, current + 1) : questions;

    function resetState() {
        setTimeout(() => {
            setQuestions([]);
            setIsLoading(true);
            setError(null);
            setCurrent(0);
            setUserAnswers([])
            setDisableSubmitBtn(true);
            setIsFinished(false);
            setScore(0);
            setPoints(0);
            setSessionId("")
            setResetKey(k => k + 1)
        }, 500)
    }
    
    function handleAnswerChange(questionId: string, answer: string) {
        setUserAnswers(prevAnswers =>
            prevAnswers.map(item => item.id === questionId ? { ...item, selectedAnswer: answer } : item
            )
        );

        setQuestions(prev => 
            prev.map((q) => (q.id === questionId ? { ...q, selectedAnswer: answer } : q
            )));

        setTimeout(() => {
            nextQuestion();
        }, 600)
    }

    function nextQuestion() {
        if (current < questions.length - 1)
            setCurrent((current) => current + 1);
        else
            setDisableSubmitBtn(false);
    }

    const handleSubmit = async (e: any) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost:8000/api/quiz/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ answers: userAnswers, seconds, sessionId })
            })
            const serverResult = await response.json();
            setQuestions(serverResult.questions);
            setScore(serverResult.score);
            setPoints(serverResult.points)
            console.log(serverResult);
        } catch (error) {
            console.error('Failed to submit quiz:', error);
        } finally {
            setIsFinished(true);
        }
    }

    if (isLoading) {
        return (
            <div className="w-full h-full flex items-center justify-center gap-3">
                <Spinner className="size-6"/>
                <p className="text-[24px]">Loading quiz...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="quiz-error">
                <p className="text-red-500 text-lg">Failed to load quiz: {error}</p>
            </div>
        );
    } 

    if (isFinished) {
        return (
            <div className="w-full h-full flex flex-col items-center gap-5">
                <h1 className="game-title mt-8">Quiz Complete!</h1>

                <div className="flex gap-4 *:*:text-[18px]">
                    <p className="font-bold">Score: <span className="text-gray-400">{score}/{questions.length}</span></p>

                    <p className="font-bold">Time: <span className="text-gray-400">{formatTime(seconds)}</span></p>

                    <p className="font-bold">Points: <span className="text-gray-400">{points}</span></p>
                </div>

                <button className="guess-play-again" onClick={resetState}>Play Again</button>

                {questions.map((q, i) => {
                    const cardStyle = q.isCorrect
                        ? "bg-green-950/30" 
                        : "bg-red-950/30";

                    return (
                        <Card key={i} className={`${cardStyle} w-[80%] p-3 sm:w-[70%] md:w-3/5 lg:w-1/2 flex flex-col gap-3 rounded-r-lg border border-tint-5`}>

                            {/* Header Area */}
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    Question {i + 1}
                                </span>
        
                                <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${q.isCorrect ? 'right' : 'wrong'}`}>
                                    {q.isCorrect ? <Check size={14} /> : <X size={14} />}
                                    {q.isCorrect ? 'Correct' : 'Incorrect'}
                                </span>
                            </div>

                            {/* Question Description */}
                            <p className="font-bold text-gray-100">{q.description}</p>

                            {/* Answers Section */}
                            <div className="space-y-2 text-sm">
                                {/* User's Answer */}
                                <div className={`p-3 rounded-lg ${q.isCorrect ? 'right' : 'wrong'}`}>
                                    <span className="font-medium">Your Answer: {q.selectedAnswer}</span>
                                </div>
                                
                                {/* Correct Answer (Shown only if user was wrong) */}
                                {!q.isCorrect && (
                                    <div className="p-3 rounded-lg right">
                                        <span className="font-semibold">Correct Answer: </span>
                                        {q.correctAnswer}
                                    </div>
                                )}
                            </div>
                        </Card>
                    )
                })}
            </div>
        )
    }

    return (
        <div className="w-full h-full grow flex flex-col items-center justify-between gap-6">
            {questions.length > 0 ? (
                <div className="w-full h-full grow flex flex-col items-center justify-between gap-6">
                    <div className="flex justify-between w-[90%] sm:w-[80%] md:w-[70%] lg:w-3/5 mt-6 *:text-[22px]">
                        <span>{`Question ${current + 1} of ${questions.length}`}</span>

                        <div className="flex items-center gap-4">
                            <Clock />
                            <span className="text-gray-400">{formatTime(seconds)}</span>
                            <RotateCcw className="bg-shade-5 px-1 size-8 rounded-sm border border-base hover:bg-shade-9 hover:border-shade-1" onClick={resetState}/>
                        </div>
                    </div>

                    {activeQuestions.map((question) => (
                        <div 
                            key={question.description} 
                            className="p-8 rounded-lg bg-base w-[80%] sm:w-[70%] md:w-3/5 lg:w-1/2 border-2 border-tint-7 shadow-2xl">

                            <h3 className="font-semibold text-[26px] border-b border-white p-1 mb-4">{question.description}</h3>

                            <RadioGroup
                                value={question.selectedAnswer ?? ""}
                                onValueChange={(answer) => handleAnswerChange(question.id, answer)}
                            >
                                {question.answers.map((answer) => {
                                    const id = `${question.description}-${answer}`;
                                    return (
                                        <div key={id} className="flex items-center space-x-2 *:m-2 *:text-[18px] *:text-white">
                                            <RadioGroupItem className="transition hover:scale-120 hover:shadow-[1px_1px_10px_darkGray]" value={answer} id={id} />
                                            <Label htmlFor={id}>{answer}</Label>
                                        </div>
                                    );
                                })}
                            </RadioGroup>

                            {question.isCorrect !== null && (
                                <p className={question.isCorrect ? "text-green-600" : "text-red-600"}>
                                    {question.isCorrect ? "Correct!" : "Incorrect"}
                                </p>
                            )}
                        </div>
                    ))}

                    <Button disabled={disableSubmitBtn} onClick={handleSubmit} className="btn">Submit</Button>

                    <div className="p-12 w-screen flex flex-col items-center gap-12 bg-shade-5">
                        <div className="grid grid-cols-5 gap-8 w-full max-w-4xl">
                            {questions.map((question, i) => {
                                const isAnswered = question.selectedAnswer !== null;
                                const baseStyle = 'px-8 py-5 rounded-sm bg-base hover:bg-shade-7 hover:scale-110 border border-white transition text-center';
                                const answerStyle = 'bg-gray-800 hover:scale-110 hover:bg-black text-white border border-white transition';
                                const activeStyle = isAnswered ? `${baseStyle} ${answerStyle}` : baseStyle;
                                return (
                                    <Card
                                        key={question.description}
                                        onClick={() => setCurrent(i)}
                                        className={activeStyle}
                                    >{`Q${i + 1}`}</Card>
                                )
                            })}
                        </div>
                    </div>
                </div>
            ): null}
        </div>
    ); 
}