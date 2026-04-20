import { useEffect, useState } from 'react';

interface HomePageProps {
  onStart: () => void;
  confirmedSlot?: string | null;
}

export default function HomePage({ onStart, confirmedSlot }: HomePageProps) {
  const [waitMinutes] = useState(() => Math.floor(Math.random() * 20) + 5);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const formatWait = () => {
    const mins = Math.max(1, waitMinutes - Math.floor(tick / 60));
    return mins >= 60
      ? `${Math.floor(mins / 60)}h ${mins % 60}m`
      : `${mins} min`;
  };

  const formatSlot = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString('en-GB', {
      weekday: 'long', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--cream)' }}>
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between border-b border-black/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'var(--teal)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <span className="font-semibold tracking-tight" style={{ fontFamily: 'DM Serif Display, serif', fontSize: '1.1rem' }}>
            MedTriage
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-full" style={{ background: 'var(--teal)', color: 'white' }}>
          <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse inline-block" />
          Clinic open
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-lg w-full">

          {confirmedSlot ? (
            <div className="animate-fade-up mb-10 p-6 rounded-2xl border-2" style={{ borderColor: 'var(--teal)', background: 'white' }}>
              <div className="text-3xl mb-2">✅</div>
              <p className="font-semibold mb-1" style={{ color: 'var(--teal)' }}>Your appointment is booked</p>
              <p className="text-sm" style={{ color: 'var(--muted)' }}>{formatSlot(confirmedSlot)}</p>
            </div>
          ) : null}

          {/* Wait time badge */}
          <div className="animate-fade-up inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
            style={{ background: 'var(--ink)', color: 'var(--cream)' }}>
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block" style={{ animation: 'pulse-dot 1.5s ease infinite' }} />
            See a doctor in {formatWait()}
          </div>

          <h1 className="animate-fade-up delay-100 text-5xl md:text-6xl leading-tight mb-4"
            style={{ fontFamily: 'DM Serif Display, serif' }}>
            Get the care<br />
            <em>you need</em>
          </h1>

          <p className="animate-fade-up delay-200 text-lg mb-10" style={{ color: 'var(--muted)' }}>
            Answer 5 quick questions and we'll match you with the right level of care and book your appointment instantly.
          </p>

          <button
            onClick={onStart}
            className="animate-fade-up delay-300 w-full md:w-auto px-10 py-4 rounded-full text-lg font-medium transition-all duration-200 hover:scale-105 active:scale-95"
            style={{ background: 'var(--teal)', color: 'white', boxShadow: '0 4px 24px rgba(13,115,119,0.35)' }}
          >
            Book a consultation →
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs" style={{ color: 'var(--muted)' }}>
        Available Mon–Fri, 08:00–18:00 · 4 clinicians on duty
      </footer>
    </div>
  );
}
