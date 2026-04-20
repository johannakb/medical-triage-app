export interface Question {
  id: number;
  text: string;
  options: { label: string; score: number }[];
}

export interface AssessmentResponse {
  recommendation: "Chat" | "Nurse" | "Doctor";
  availableSlots: string[];
}

export interface BookingResponse {
  confirmationId: string;
  slot: string;
  recommendation: string;
}

export const QUESTIONS: Question[] = [
  { id: 1, text: "How would you describe your main symptom?", options: [{ label: "Mild discomfort", score: 1 }, { label: "Moderate pain", score: 2 }, { label: "Severe pain", score: 3 }] },
  { id: 2, text: "How long have you had this symptom?", options: [{ label: "Less than 24 hours", score: 1 }, { label: "1-3 days", score: 2 }, { label: "More than 3 days", score: 3 }] },
  { id: 3, text: "Does the symptom affect your daily activities?", options: [{ label: "Not at all", score: 1 }, { label: "Somewhat", score: 2 }, { label: "Significantly", score: 3 }] },
  { id: 4, text: "Have you experienced this symptom before?", options: [{ label: "Yes, resolved on its own", score: 1 }, { label: "Yes, needed treatment", score: 2 }, { label: "No, this is new", score: 3 }] },
  { id: 5, text: "Do you have fever, difficulty breathing, or chest pain?", options: [{ label: "None of these", score: 1 }, { label: "One of these", score: 2 }, { label: "Two or more", score: 3 }] },
];

const BASE_URL = "http://localhost:8080";

export async function submitAssessment(score: number): Promise<AssessmentResponse> {
  const res = await fetch(BASE_URL + "/assessment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ score }) });
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

export async function createBooking(slot: string, recommendation: string): Promise<BookingResponse> {
  const res = await fetch(BASE_URL + "/booking", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slot, recommendation }) });
  if (!res.ok) throw new Error("Failed");
  return res.json();
}