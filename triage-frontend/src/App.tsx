import { useState } from 'react';
import { AssessmentResponse, BookingResponse, submitAssessment } from './data/questions';
import HomePage from './pages/HomePage';
import QuestionnairePage from './pages/QuestionnairePage';
import ResultsPage from './pages/ResultsPage';
import ConfirmedPage from './pages/ConfirmedPage';

type AppScreen = 'home' | 'questionnaire' | 'results' | 'confirmed';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [result, setResult] = useState<AssessmentResponse | null>(null);
  const [booking, setBooking] = useState<BookingResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSlot, setLastSlot] = useState<string | null>(null);

  const handleStart = () => { setResult(null); setBooking(null); setError(null); setScreen('questionnaire'); };

  const handleComplete = async (score: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await submitAssessment(score);
      setResult(res);
      setScreen('results');
    } catch {
      setError('Could not reach the server. Is the backend running?');
      setScreen('home');
    } finally { setLoading(false); }
  };

  const handleBooked = (slot: string, bookingRes: BookingResponse) => {
    setLastSlot(slot);
    setBooking(bookingRes);
    setScreen('confirmed');
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <p style={{ color: 'var(--muted)' }}>Analysing your responses...</p>
    </div>
  );

  return (
    <>
      {screen === 'home' && <HomePage onStart={handleStart} confirmedSlot={lastSlot} />}
      {screen === 'questionnaire' && <QuestionnairePage onComplete={handleComplete} onCancel={() => setScreen('home')} />}
      {screen === 'results' && result && <ResultsPage result={result} onBooked={handleBooked} onCancel={() => setScreen('home')} />}
      {screen === 'confirmed' && booking && lastSlot && <ConfirmedPage slot={lastSlot} recommendation={booking.recommendation} confirmationId={booking.confirmationId} onHome={() => setScreen('home')} />}
    </>
  );
}