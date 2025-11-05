import React, { useState, useEffect, useRef } from "react";
import {
  ChevronRight,
  BookOpen,
  Play,
  CheckCircle,
  XCircle,
  Home,
  BarChart3,
  ArrowRight,
  Volume2,
  VolumeX,
} from "lucide-react";

function App() {
  const [mode, setMode] = useState("home");
  const [questions, setQuestions] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [selectedChapter, setSelectedChapter] = useState("");
  const [stats, setStats] = useState({ total: 0, correct: 0 });
  const [timeLeft, setTimeLeft] = useState(90); // 30 seconds per question
  const [isSpeaking, setIsSpeaking] = useState(false);
  const timerRef = useRef(null);

  // Load questions from public/questions.json
  useEffect(() => {
    fetch("/questions.json")
      .then((res) => res.json())
      .then((data) => setQuestions(data))
      .catch((err) => console.error("Failed to load questions:", err));
  }, []);

  // Load stats
  useEffect(() => {
    const saved = localStorage.getItem("mathsStats");
    if (saved) setStats(JSON.parse(saved));
  }, []);

  // Timer logic
  useEffect(() => {
    if (mode === "quiz" && !showResult && quizQuestions.length > 0) {
      setTimeLeft(30);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            submitAnswer(); // Auto-submit when time ends
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [mode, currentQ, showResult, quizQuestions.length]);

  // Voice synthesis
  const speak = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const startQuiz = () => {
    if (questions.length === 0) return;
    const shuffled = [...questions]
      .sort(() => 0.5 - Math.random())
      .slice(0, 10);
    setQuizQuestions(shuffled);
    setCurrentQ(0);
    setScore(0);
    setUserAnswer("");
    setShowResult(false);
    setTimeLeft(30);
    setMode("quiz");
  };

  const submitAnswer = () => {
    clearInterval(timerRef.current);
    const correct = quizQuestions[currentQ].answer.toLowerCase().trim();
    const user = userAnswer.trim().toLowerCase();
    const correctFirst = correct.split(" ")[0];
    const match = correct.includes(user) || user.includes(correctFirst);

    setIsCorrect(match);
    if (match) setScore(score + 1);
    setShowResult(true);
  };

  const nextQuestion = () => {
    stopSpeaking();
    if (currentQ < quizQuestions.length - 1) {
      setCurrentQ(currentQ + 1);
      setUserAnswer("");
      setShowResult(false);
      setTimeLeft(30);
    } else {
      const finalScore = isCorrect ? score + 1 : score;
      const newStats = {
        total: stats.total + quizQuestions.length,
        correct: stats.correct + finalScore,
      };
      setStats(newStats);
      localStorage.setItem("mathsStats", JSON.stringify(newStats));
      setMode("result");
    }
  };

  const browseChapter = (chapter) => {
    setSelectedChapter(chapter);
    setMode("browse");
  };

  const chapters = [...new Set(questions.map((q) => q.chapter))];

  if (questions.length === 0 && mode !== "home") {
    return <div className='p-8 text-center'>Loading questions...</div>;
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100'>
      {/* Header */}
      <header className='bg-white shadow-sm border-b border-gray-200'>
        <div className='max-w-4xl mx-auto px-4 py-3 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <div className='w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold'>
              M8
            </div>
            <h1 className='text-xl font-bold text-gray-800'>CBSE Maths 8</h1>
          </div>
          <button onClick={() => setMode("home")} className='p-2'>
            <Home className='w-5 h-5' />
          </button>
        </div>
      </header>

      {/* HOME */}
      {mode === "home" && (
        <div className='max-w-4xl mx-auto p-4'>
          <div className='text-center mb-8 mt-6'>
            <h2 className='text-3xl font-bold text-gray-800 mb-2'>Welcome!</h2>
            <p className='text-gray-600'>Practice Class 8 Maths with fun</p>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-8'>
            <button
              onClick={startQuiz}
              disabled={questions.length === 0}
              className='bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-2xl shadow-lg transform transition hover:scale-105 disabled:opacity-50'
            >
              <Play className='w-12 h-12 mx-auto mb-3' />
              <h3 className='text-xl font-bold'>Start Quiz</h3>
              <p className='text-sm mt-1'>10 questions • 30s each</p>
            </button>

            <button
              onClick={() => setMode("chapters")}
              className='bg-gradient-to-r from-green-500 to-teal-600 text-white p-6 rounded-2xl shadow-lg transform transition hover:scale-105'
            >
              <BookOpen className='w-12 h-12 mx-auto mb-3' />
              <h3 className='text-xl font-bold'>Browse Topics</h3>
              <p className='text-sm mt-1'>Chapter-wise review</p>
            </button>
          </div>

          <div className='bg-white rounded-2xl p-6 shadow-md'>
            <h3 className='font-semibold flex items-center gap-2 mb-2'>
              <BarChart3 className='w-5 h-5' />
              Progress
            </h3>
            <div className='text-3xl font-bold text-indigo-600'>
              {stats.total > 0
                ? Math.round((stats.correct / stats.total) * 100)
                : 0}
              %
            </div>
            <p className='text-sm text-gray-600'>
              {stats.correct} / {stats.total} correct
            </p>
          </div>
        </div>
      )}

      {/* CHAPTERS */}
      {mode === "chapters" && (
        <div className='max-w-4xl mx-auto p-4'>
          <h2 className='text-2xl font-bold mb-6 text-center'>
            Select Chapter
          </h2>
          <div className='space-y-3'>
            {chapters.map((ch, i) => (
              <button
                key={i}
                onClick={() => browseChapter(ch)}
                className='w-full bg-white p-4 rounded-xl shadow-md flex items-center justify-between hover:shadow-lg transition'
              >
                <span className='font-medium text-left'>{ch}</span>
                <ChevronRight className='w-5 h-5 text-gray-400' />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* QUIZ */}
      {mode === "quiz" && quizQuestions.length > 0 && (
        <div className='max-w-2xl mx-auto p-4'>
          <div className='bg-white rounded-2xl shadow-xl p-6'>
            <div className='flex justify-between items-center mb-4'>
              <span className='text-sm font-medium text-indigo-600'>
                Q{currentQ + 1} / {quizQuestions.length}
              </span>
              <div className='flex items-center gap-3'>
                <span className='text-sm font-medium'>Score: {score}</span>
                <div
                  className={`text-lg font-bold ${
                    timeLeft <= 10 ? "text-red-600" : "text-gray-700"
                  }`}
                >
                  {timeLeft}s
                </div>
              </div>
            </div>

            <div className='mb-4 flex items-start justify-between'>
              <h3 className='text-lg font-semibold text-gray-800 flex-1'>
                {quizQuestions[currentQ].question}
              </h3>
              <button
                onClick={() => speak(quizQuestions[currentQ].question)}
                className='ml-2 p-2 rounded-full bg-indigo-100 text-indigo-600 hover:bg-indigo-200 transition'
                title='Read Question'
              >
                {isSpeaking ? (
                  <VolumeX className='w-5 h-5' />
                ) : (
                  <Volume2 className='w-5 h-5' />
                )}
              </button>
            </div>

            <span className='text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full mb-4 inline-block'>
              {quizQuestions[currentQ].chapter}
            </span>

            <input
              type='text'
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && !showResult && userAnswer && submitAnswer()
              }
              placeholder='Your answer...'
              className='w-full p-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:outline-none text-lg mb-4'
              autoFocus
              disabled={showResult}
            />

            {!showResult && userAnswer && (
              <button
                onClick={submitAnswer}
                className='w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition'
              >
                Submit
              </button>
            )}

            {showResult && (
              <div
                className={`mt-4 p-4 rounded-lg ${
                  isCorrect ? "bg-green-100" : "bg-red-100"
                }`}
              >
                <div className='flex items-center gap-2 mb-2'>
                  {isCorrect ? (
                    <CheckCircle className='w-5 h-5 text-green-600' />
                  ) : (
                    <XCircle className='w-5 h-5 text-red-600' />
                  )}
                  <span className='font-semibold'>
                    {isCorrect ? "Correct!" : "Incorrect"}
                  </span>
                </div>
                <p className='text-sm'>
                  <strong>Answer:</strong> {quizQuestions[currentQ].answer}
                </p>
                <div className='flex items-start justify-between mt-2'>
                  <p className='text-sm flex-1'>
                    <strong>Explanation:</strong>{" "}
                    {quizQuestions[currentQ].explanation}
                  </p>
                  <button
                    onClick={() => speak(quizQuestions[currentQ].explanation)}
                    className='ml-2 p-2 rounded-full bg-gray-200 hover:bg-gray-300 transition'
                    title='Read Explanation'
                  >
                    <Volume2 className='w-4 h-4' />
                  </button>
                </div>

                <button
                  onClick={nextQuestion}
                  className='mt-4 w-full bg-indigo-600 text-white py-3 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-indigo-700 transition'
                >
                  Next Question
                  <ArrowRight className='w-4 h-4' />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BROWSE */}
      {mode === "browse" && (
        <div className='max-w-4xl mx-auto p-4'>
          <h2 className='text-2xl font-bold mb-4'>{selectedChapter}</h2>
          <div className='space-y-4'>
            {questions
              .filter((q) => q.chapter === selectedChapter)
              .map((q, i) => (
                <details key={i} className='bg-white rounded-xl shadow-md p-4'>
                  <summary className='font-semibold cursor-pointer flex justify-between items-center'>
                    {q.question}
                    <ChevronRight className='w-5 h-5 transform transition rotate-90' />
                  </summary>
                  <div className='mt-3 pl-4 border-l-4 border-indigo-500'>
                    <p className='font-medium text-green-700'>
                      Answer: {q.answer}
                    </p>
                    <p className='text-sm text-gray-600 mt-1'>
                      Explanation: {q.explanation}
                    </p>
                  </div>
                </details>
              ))}
          </div>
        </div>
      )}

      {/* RESULT */}
      {mode === "result" && (
        <div className='max-w-2xl mx-auto p-4'>
          <div className='bg-white rounded-2xl shadow-xl p-8 text-center'>
            <div className='text-6xl font-bold text-indigo-600 mb-4'>
              {score}/{quizQuestions.length}
            </div>
            <h2 className='text-2xl font-bold mb-2'>Quiz Complete!</h2>
            <p className='text-gray-600 mb-6'>
              You scored {score} out of {quizQuestions.length}
            </p>
            <div className='flex gap-3 justify-center'>
              <button
                onClick={startQuiz}
                className='bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700'
              >
                Try Again
              </button>
              <button
                onClick={() => setMode("home")}
                className='bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300'
              >
                Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
