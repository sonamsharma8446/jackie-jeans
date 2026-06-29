export type HeightValue = string;
export type WaistPreference = 'snug' | 'slightly-relaxed' | 'relaxed';
export type WaistbandPosition = 'high-rise' | 'mid-rise' | 'low-rise';
export type ThighFit = 'fitted' | 'relaxed' | 'loose';
export type FitFrustration =
  | 'waist-gap'
  | 'hip-tightness'
  | 'wrong-length'
  | 'thigh-fit'
  | 'rise'
  | 'other';

export interface BrandSize {
  brand: string;
  size: string;
}

export interface FitProfile {
  height: string;
  weight?: string;
  waist: string;
  hip: string;
  waistPreference: WaistPreference;
  waistbandPosition: WaistbandPosition;
  thighFit: ThighFit;
  brands: string[];
  brandSizes: BrandSize[];
  fitFrustration: FitFrustration[];
  completedAt: string;
  flowType: 'manual' | 'voice';
}

export interface QuizStep {
  id: string;
  title: string;
  description?: string;
  type:
    | 'dropdown'
    | 'number'
    | 'single-select'
    | 'multi-select'
    | 'brand-select'
    | 'brand-sizes'
    | 'summary';
  optional?: boolean;
}

export type QuizState = Partial<FitProfile>;

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  currentQuestion: string;
  phase: VoicePhase;
}

export type VoicePhase =
  | 'welcome'
  | 'height'
  | 'weight'
  | 'waist'
  | 'hip'
  | 'waistPreference'
  | 'waistbandPosition'
  | 'thighFit'
  | 'brands'
  | 'brandSizes'
  | 'fitFrustration'
  | 'complete';
