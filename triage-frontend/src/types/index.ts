export interface Question {
  id: number;
  text: string;
  options: { label: string; score: number }[];
}

export interface AssessmentResponse {
  recommendation: 'Chat' | 'Nurse' | 'Doctor';
  availableSlots: string[];
}

export interface BookingResponse {
  confirmationId: string;
  slot: string;
  recommendation: string;
}

export type AppScreen =
  | 'home'
  | 'questionnaire'
  | 'results'
  | 'confirmed';
