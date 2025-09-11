'use client'

import { useState, useEffect, useCallback } from 'react'

interface Question {
  id: number
  question: string
  options: string[]
  correctAnswer?: number // Optional, for future scoring
}

interface QuizProps {
  onComplete: (answers: number[]) => void
}

// Add your questions here - easy to extend
const questions: Question[] = [
  {
    id: 1,
    question: "What's your preferred coding time?",
    options: ["Early morning", "Late night", "Afternoon", "Whenever inspired"],
    correctAnswer: 0
  },
  {
    id: 2,
    question: "How do you debug code?",
    options: ["Print statements", "Debugger", "Rubber duck", "Prayer"],
    correctAnswer: 1
  },
  {
    id: 3,
    question: "Your favorite programming paradigm?",
    options: ["Functional", "Object-Oriented", "Procedural", "Chaos"],
    correctAnswer: 0
  },
  // Add more questions here as needed
]

export default function Quiz({ onComplete }: QuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [timeLeft, setTimeLeft] = useState(100) // Percentage for timer bar
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)

  const currentQuestion = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex === questions.length - 1

  const handleNextQuestion = useCallback(() => {
    if (isLastQuestion) {
      onComplete(answers)
    } else {
      setCurrentQuestionIndex(prev => prev + 1)
      setTimeLeft(100)
      setSelectedAnswer(null)
    }
  }, [isLastQuestion, onComplete, answers])

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          handleNextQuestion()
          return 100
        }
        return prev - 2 // Decrease by 2% every 100ms (5 seconds total)
      })
    }, 100)

    return () => clearInterval(timer)
  }, [currentQuestionIndex, handleNextQuestion])

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
    const newAnswers = [...answers, answerIndex]
    setAnswers(newAnswers)
    
    // Brief delay to show selection before moving on
    setTimeout(() => {
      handleNextQuestion()
    }, 300)
  }

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center p-8" style={{
      background: 'radial-gradient(circle at 50% 50%, #383691, #333 100%)'
    }}>
      {/* Question */}
      <div className="w-full max-w-4xl mb-12">
        <h2 className="text-4xl md:text-5xl font-jacquard text-white text-center mb-8" style={{
          textShadow: '0 0 30px rgba(102, 126, 234, 0.6)',
          letterSpacing: '0.1em'
        }}>
          {currentQuestion.question}
        </h2>
        
        {/* Timer Bar */}
        <div className="w-full h-8 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm" style={{
          boxShadow: '0 0 20px rgba(102, 126, 234, 0.3), inset 0 0 20px rgba(0,0,0,0.3)'
        }}>
          <div 
            className="h-full transition-all duration-100 ease-linear rounded-full"
            style={{
              width: `${timeLeft}%`,
              background: `linear-gradient(90deg, #667eea 0%, #764ba2 100%)`,
              boxShadow: '0 0 20px rgba(102, 126, 234, 0.8)'
            }}
          />
        </div>
        
        {/* Question counter */}
        <p className="text-white/60 text-center mt-4 font-jacquard">
          Question {currentQuestionIndex + 1} of {questions.length}
        </p>
      </div>

      {/* 2x2 Answer Grid */}
      <div className="grid grid-cols-2 gap-6 w-full max-w-2xl">
        {currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(index)}
            disabled={selectedAnswer !== null}
            className={`p-8 rounded-2xl text-white font-jacquard text-xl transition-all duration-300 transform hover:scale-105 ${
              selectedAnswer === index ? 'scale-105' : ''
            }`}
            style={{
              background: selectedAnswer === index 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: selectedAnswer === index
                ? '0 0 40px rgba(102, 126, 234, 0.8), 0 0 80px rgba(118, 75, 162, 0.6)'
                : '0 0 20px rgba(102, 126, 234, 0.2)',
              letterSpacing: '0.05em'
            }}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}