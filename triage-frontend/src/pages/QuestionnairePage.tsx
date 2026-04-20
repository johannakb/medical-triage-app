import { useState, useEffect } from 'react';
import { QUESTIONS } from '../data/questions';

interface QuestionnairePageProps {
  onComplete: (score: number) => void;
  onCancel: () => void;
}

export default function QuestionnairePage({ onComplete, onCancel }: QuestionnairePageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(Array(QUESTIONS.length).fill(-1));
  const [direction, setDirection] = useState<'left' | 'right'>('left');
  const [animKey, setAnimKey] = useState(0);

  const question = QUESTIONS[currentIndex];
  const selectedScore = answers[currentIndex];
  const progress = ((currentIndex) / QUESTIONS.length) * 100;

  const goTo = (index: number, dir: 'left' | 'right') => {
    setDirection(dir);
    setAnimKey(k => k + 1);
    setCurrentIndex(index);
  };

  const handleAnswer = (score: number) => {
    const newAnswers = [...answers];
    newAnswers[currentIndex] = score;
    setAnswers(newAnswers);

    if (currentIndex < QUESTIONS.length - 1) {
      setTimeout(() => goTo(currentIndex + 1, 'left'), 150);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) goTo(currentIndex - 1, 'right');
  };

  const handleSubmit = () => {
    const total = answers.reduce((sum, s) => sum + s, 0);
    onComplete(total);
  };

  const allAnswered = answers.every(a => a !== -1);
  const isLast = currentIndex === QUESTIONS.length - 1;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--cream)' }}>
      {/* Top bar */}
      <header className="px-6 py-5 flex items-center justify-between border-b border-black/10">
        <button
          onClick={handleBack}
          disabled={currentIndex === 0}
          className="flex items-center gap-1 text-sm font-medium transition-opacity"
          style={{ color: currentIndex === 0 ? 'var(--muted)' : 'var(--ink)', opacity: currentIndex === 0 ? 0.3 : 1 }}
        >
          ← Back
        </button>

        <span className="text-sm font-medium" style={{ color: 'var(--muted)' }}>
          Question {currentIndex + 1} of {QUESTIONS.length}
        </span>

        <button
          onClick={onCancel}
          className="text-sm font-medium transition-colors hover:opacity-70"
          style={{ color: 'var(--coral)' }}
        >
          Cancel
        </button>
      </header>

      {/* Progress bar */}
      <div className="h-1 w-full" style={{ background: '#E5E7EB' }}>
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%`, background: 'var(--teal)' }}
        />
      </div>

      {/* Question */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="max-w-lg w-full">

          <div
            key={animKey}
            className={direction === 'left' ? 'animate-slide-left' : 'animate-slide-right'}
          >
            {/* Step dots */}
            <div className="flex gap-1.5 mb-8">
              {QUESTIONS.map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    background: i === currentIndex ? 'var(--teal)' : answers[i] !== -1 ? 'var(--teal-light)' : '#D1D5DB',
                    width: i === currentIndex ? '2rem' : '0.75rem',
                  }}
                />
              ))}
            </div>

            <h2 className="text-3xl md:text-4xl mb-10 leading-snug"
              style={{ fontFamily: 'DM Serif Display, serif' }}>
              {question.text}
            </h2>

            <div className="flex flex-col gap-3">
              {question.options.map((opt) => {
                const isSelected = selectedScore === opt.score;
                return (
                  <button
                    key={opt.score}
                    onClick={() => handleAnswer(opt.score)}
                    className="w-full text-left px-6 py-4 rounded-2xl border-2 transition-all duration-200 font-medium text-base hover:scale-[1.02] active:scale-[0.98]"
                    style={{
                      borderColor: isSelected ? 'var(--teal)' : 'transparent',
                      background: isSelected ? 'var(--teal)' : 'white',
                      color: isSelected ? 'white' : 'var(--ink)',
                      boxShadow: isSelected ? '0 4px 20px rgba(13,115,119,0.25)' : '0 1px 4px rgba(0,0,0,0.08)',
                    }}
                  >
                    <span className="mr-3 opacity-50 text-sm">{opt.score === 1 ? 'A' : opt.score === 2 ? 'B' : 'C'}</span>
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Submit on last question */}
            {isLast && allAnswered && (
              <button
                onClick={handleSubmit}
                className="mt-8 w-full py-4 rounded-full text-lg font-medium transition-all duration-200 hover:scale-105 active:scale-95"
                style={{ background: 'var(--teal)', color: 'white', boxShadow: '0 4px 24px rgba(13,115,119,0.35)' }}
              >
                See my recommendation →
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
