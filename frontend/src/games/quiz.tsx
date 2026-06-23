import { useState } from "react"
import { Button } from "../components/ui/button.tsx";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group.tsx";
import { Label } from "../components/ui/label.tsx";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, } from "../components/ui/dialog"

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
            description: 'Who won the 2025-26 NBA MVP?',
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
    const [submit, setSubmit] = useState(false);
    const [showSubmitBtn, setShowSubmitBtn] = useState(true);
    const [showDialog, setShowDialog] = useState(false);

    const score = questions.filter(q => q.isCorrect).length;

    function handleAnswerChange(description: string, answer: string) {
        setQuestions((prev) =>
            prev.map((q) => (q.description === description ? { ...q, selectedAnswer: answer } : q))
        );
    }

    function handleSubmit() {
        setSubmit(true);
        setShowSubmitBtn(false);
        setShowDialog(true);

        setQuestions((prev) =>
            prev.map((q) => ({ ...q, isCorrect: q.selectedAnswer === q.correctAnswer }))
        );
    }

    function DisplayDialog() {
        
    }

    return (
        <div className="space-y-8">
            {questions.map((question) => (
                <div key={question.description} className="space-y-2">
                    <h3 className="font-semibold">{question.description}</h3>

                    <RadioGroup
                        disabled={submit}
                        value={question.selectedAnswer ?? undefined}
                        onValueChange={(answer) => handleAnswerChange(question.description, answer)}
                    >
                        {question.answers.map((answer) => {
                            const id = `${question.description}-${answer}`;
                            return (
                                <div key={id} className="flex items-center space-x-2">
                                    <RadioGroupItem value={answer} id={id} />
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
            {showSubmitBtn && <Button onClick={handleSubmit}>Submit</Button>}
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>Quiz Results</DialogTitle>
                    <DialogDescription>
                        Final Score: {score}/{questions.length}
                    </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button onClick={() => setShowDialog(false)} variant="outline">Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}