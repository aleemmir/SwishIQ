import { useEffect, useState,  } from "react"
import { Button } from "../components/ui/button.tsx";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group.tsx";
import { Label } from "../components/ui/label.tsx";
import { Card } from "../components/ui/card.tsx";
import { Timer, formatTime } from "../utilities/timer.tsx";
import { Check, X, Clock } from "lucide-react";

type Question = {
    description: string;
    answers: string[];
    correctAnswer: string;
    selectedAnswer: string | null;
    isCorrect: boolean | null;
}

type Quiz = {
    questions: Question[]
}

const testQuiz: Quiz = {
    questions: [
        {
            description: 'Who won the 2026 NBA Championship?',
            answers: ['Knicks', 'Spurs', 'Thunder', 'Celtics'],
            correctAnswer: 'Knicks',
            selectedAnswer: null,
            isCorrect: null,
        },
        {
            description: 'Who won the 2025-26 Regular Season MVP?',
            answers: ['Wemby', 'Jokic', 'Luka', 'Shai'],
            correctAnswer: 'Shai',
            selectedAnswer: null,
            isCorrect: null,
        },
        {
            description: 'How many championships does Michael Jordan have?',
            answers: ['7', '8', '6', '5'],
            correctAnswer: '6',
            selectedAnswer: null,
            isCorrect: null,
        },
    ],
};


export function Quiz() {
    const [questions, setQuestions] = useState<Question[]>(testQuiz.questions);
    const [current, setCurrent] = useState(0);
    const [disableSubmitBtn, setDisableSubmitBtn] = useState(true);

    const [isFinished, setIsFinished] = useState(false);
    const seconds = Timer(isFinished);

    const activeQuestions = (!isFinished) ? questions.slice(current, current + 1) : questions;

    const score = questions.filter(q => q.isCorrect).length;

    const weight = 50;
    const points = seconds >= 150 ? 
                    Math.round((weight * (score / questions.length) / 1)) : 
                    Math.round((weight * (150 - seconds) / 150) * (weight * (score / questions.length) / 1));
    
    function handleAnswerChange(description: string, answer: string) {
        setQuestions((prev) =>
            prev.map((q) => (q.description === description ? { ...q, selectedAnswer: answer } : q))
        );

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

    function handleSubmit() {
        setQuestions((prev) =>
            prev.map((q) => ({ ...q, isCorrect: q.selectedAnswer === q.correctAnswer }))
        );
        setIsFinished(true);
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

                {questions.map((q, i) => {
                    // 1. Subtle, accessible background colors with matching borders
                    const cardStyle = q.isCorrect 
                        ? "bg-green-950/30" 
                        : "bg-red-950/30";

                    return (
                        <Card key={i} className={`${cardStyle} w-[80%] p-3 sm:w-[70%] md:w-3/5 lg:w-1/2 flex flex-col gap-3 rounded-r-lg`}>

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
                            <p className="text-base font-bold text-gray-100">{q.description}</p>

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
        <div className="w-full grow flex flex-col items-center justify-between gap-6">
            <div className="flex justify-between w-[90%] sm:w-[80%] md:w-[70%] lg:w-3/5 mt-6 *:text-[22px]">

                <span>{`Question ${current + 1} of ${questions.length}`}</span>

                <div className="flex items-center gap-4">
                    <Clock />
                    <span className="text-gray-400">{formatTime(seconds)}</span>
                </div>
                
                
            </div>

            {activeQuestions.map((question) => (
                <div 
                    key={question.description} 
                    className="p-8 rounded-lg bg-base w-[80%] sm:w-[70%] md:w-3/5 lg:w-1/2 border-2 border-tint-7 shadow-2xl">

                    <h3 className="font-semibold text-[28px] border-b border-white p-1 mb-4">{question.description}</h3>

                    <RadioGroup
                        value={question.selectedAnswer ?? undefined}
                        onValueChange={(answer) => handleAnswerChange(question.description, answer)}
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

            <div className="p-12 w-full flex flex-col items-center gap-12 bg-shade-5">
                <div className="flex gap-8">
                    {questions.map((question, i) => {
                        const isAnswered = question.selectedAnswer !== null;
                        const baseStyle = 'px-8 py-5 rounded-sm bg-base hover:bg-shade-7 hover:scale-110 border border-white transition';
                        const answerStyle = 'bg-gray-800 hover:scale-110 hover:bg-black text-white border border-white transition'
                        const activeStyle = isAnswered ? `${baseStyle} ${answerStyle}` : baseStyle;
                        return (
                            <Card 
                                key={question.description} 
                                onClick={() => setCurrent(i)}
                                className={activeStyle}
                                >{`Q${i + 1}`}
                            </Card>
                        )
                    })}
                </div>
            </div>    
        </div>
    );
}