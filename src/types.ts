export type Status = 'optimal' | 'attention' | 'alert';

export interface Marker {
  name: string;
  abbr: string;
  value: number;
  unit: string;
  status: Status;
  refRange: { min: number; max: number };
  optimalRange: { min: number; max: number };
  displayRange: { min: number; max: number }; // For the bar visualization
  description: string;
}

export interface SystemAnalysis {
  system: string;
  score: number;
  summary: string;
}

export interface Recommendation {
  category: string;
  text: string;
}

export interface QuestionnaireData {
  reason: string;
  sex: 'Feminino' | 'Masculino';
  birthDate: string;
  age: number;
  height: number;
  weight: number;
  bmi: number;
  bmiStatus: string;
  conditions: string[];
  medications: string;
  supplements: string;
  sleepHours: number;
  stressLevel: number;
  physicalActivity: string;
  dietType: string;
  symptoms: string[];
  observations: string;
  fullName: string;
  email: string;
  confirmEmail: string;
  acceptedTerms: boolean;
  acceptedDisclaimer: boolean;
  acceptedMarketing: boolean;
}

export interface AnalysisData {
  date: string;
  patientInfo?: {
    fullName: string;
    age: number;
    bmi: number;
    bmiStatus: string;
  };
  markers: Marker[];
  systemAnalysis: SystemAnalysis[];
  recommendations: Recommendation[];
  doctorQuestions: string[];
}
