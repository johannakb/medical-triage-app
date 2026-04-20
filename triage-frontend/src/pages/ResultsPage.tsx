import { useState } from "react";

interface AssessmentResponse {
  recommendation: "Chat" | "Nurse" | "Doctor";
  availableSlots: string[];
}

interface BookingResponse {
  confirmationId: string;
  slot: string;
  recommendation: string;
}

interface ResultsPageProps {
  result: AssessmentResponse;
  onBooked: (slot: string, booking: BookingResponse) => void;
  onCancel: () => void;
}

const CONFIG = {
  Chat: { emoji: "💬", color: "#0D7377", bg: "#E6F4F4", title: "Online Chat", description: "Your symptoms are mild. A nurse will chat with you online." },
  Nurse: { emoji: "🩺", color: "#D4A843", bg: "#FBF3E0", title: "Nurse Appointment", description: "You would benefit from seeing a nurse in person." },
  Doctor: { emoji: "⚕️", color: "#E8635A", bg: "#FDECEA", title: "Doctor Appointment", description: "We recommend you see a doctor as soon as possible." },
};

const fmt = (iso: string) => {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-GB", { weekday: "short", month: "short", day: "numeric" }),
    time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
  };
};

export default function ResultsPage({ result, onBooked, onCancel }: ResultsPageProps) {
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const config = CONFIG[result.recommendation];

  const handleBook = async () => {
    if (!selectedSlot) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot: selectedSlot, recommendation: result.recommendation }),
      });
      const booking = await res.json();
      onBooked(selectedSlot, booking);
    } catch { setError("Failed to book. Please try again."); }
    finally { setLoading(false); }
  };

  const slotsByDate: Record<string, string[]> = {};
  result.availableSlots.slice(0, 24).forEach(slot => {
    const date = fmt(slot).date;
    if (!slotsByDate[date]) slotsByDate[date] = [];
    slotsByDate[date].push(slot);
  });

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--cream)" }}>
      <header className="px-6 py-5 flex items-center justify-between border-b border-black/10">
        <span style={{ fontFamily: "DM Serif Display, serif", fontSize: "1.1rem", fontWeight: 600 }}>MedTriage</span>
        <button onClick={onCancel} style={{ color: "var(--coral)", fontSize: "0.875rem" }}>Start over</button>
      </header>
      <main className="flex-1 px-6 py-8 max-w-lg mx-auto w-full">
        <div className="rounded-2xl p-6 mb-8" style={{ background: config.bg }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{config.emoji}</div>
          <div style={{ color: config.color, fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.25rem" }}>Recommended care</div>
          <h2 style={{ fontFamily: "DM Serif Display, serif", fontSize: "1.5rem", marginBottom: "0.5rem" }}>{config.title}</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>{config.description}</p>
        </div>
        <h3 style={{ fontFamily: "DM Serif Display, serif", fontSize: "1.25rem", marginBottom: "1rem" }}>Choose a time</h3>
        {Object.entries(slotsByDate).map(([date, slots]) => (
          <div key={date} style={{ marginBottom: "1.25rem" }}>
            <div style={{ color: "var(--muted)", fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.5rem" }}>{date}</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
              {slots.map(slot => (
                <button key={slot} onClick={() => setSelectedSlot(slot)} style={{
                  padding: "0.625rem", borderRadius: "0.75rem", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer",
                  background: selectedSlot === slot ? "var(--teal)" : "white",
                  color: selectedSlot === slot ? "white" : "var(--ink)",
                  border: selectedSlot === slot ? "2px solid var(--teal)" : "2px solid transparent",
                }}>
                  {fmt(slot).time}
                </button>
              ))}
            </div>
          </div>
        ))}
        {error && <p style={{ color: "var(--coral)", fontSize: "0.875rem", textAlign: "center", marginTop: "1rem" }}>{error}</p>}
        <button onClick={handleBook} disabled={!selectedSlot || loading} style={{
          width: "100%", padding: "1rem", borderRadius: "9999px", fontSize: "1.125rem", fontWeight: 500, marginTop: "1.5rem", cursor: "pointer",
          background: "var(--teal)", color: "white", border: "none", opacity: (!selectedSlot || loading) ? 0.4 : 1,
        }}>
          {loading ? "Booking..." : selectedSlot ? "Confirm booking" : "Select a time slot"}
        </button>
      </main>
    </div>
  );
}