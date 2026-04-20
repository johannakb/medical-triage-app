interface ConfirmedPageProps {
  slot: string;
  recommendation: string;
  confirmationId: string;
  onHome: () => void;
}

export default function ConfirmedPage({ slot, recommendation, confirmationId, onHome }: ConfirmedPageProps) {
  const d = new Date(slot);
  const formatted = d.toLocaleString('en-GB', {
    weekday: 'long', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6" style={{ background: 'var(--cream)' }}>
      <div className="max-w-sm w-full text-center">

        {/* Checkmark */}
        <div className="animate-fade-up mx-auto mb-6 w-20 h-20 rounded-full flex items-center justify-center"
          style={{ background: 'var(--teal)' }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>

        <h1 className="animate-fade-up delay-100 text-4xl mb-3" style={{ fontFamily: 'DM Serif Display, serif' }}>
          You're booked!
        </h1>

        <p className="animate-fade-up delay-200 text-base mb-8" style={{ color: 'var(--muted)' }}>
          Your {recommendation.toLowerCase()} appointment is confirmed.
        </p>

        {/* Details card */}
        <div className="animate-fade-up delay-200 rounded-2xl p-6 mb-8 text-left" style={{ background: 'white', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
          <div className="flex flex-col gap-3">
            <div>
              <div className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: 'var(--muted)' }}>Appointment</div>
              <div className="font-medium">{formatted}</div>
            </div>
            <div className="h-px" style={{ background: '#F0EDE6' }} />
            <div>
              <div className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: 'var(--muted)' }}>Care type</div>
              <div className="font-medium">{recommendation}</div>
            </div>
            <div className="h-px" style={{ background: '#F0EDE6' }} />
            <div>
              <div className="text-xs uppercase tracking-widest font-semibold mb-0.5" style={{ color: 'var(--muted)' }}>Confirmation ID</div>
              <div className="font-mono text-sm" style={{ color: 'var(--teal)' }}>{confirmationId}</div>
            </div>
          </div>
        </div>

        <button
          onClick={onHome}
          className="animate-fade-up delay-300 w-full py-4 rounded-full text-lg font-medium transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ background: 'var(--ink)', color: 'var(--cream)' }}
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
