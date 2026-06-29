import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { QuizState, FitProfile } from '../types';

interface QuizContextType {
  state: QuizState;
  updateField: <K extends keyof QuizState>(key: K, value: QuizState[K]) => void;
  setComplete: (flowType: 'manual' | 'voice') => void;
  reset: () => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  totalSteps: number;
  profile: FitProfile | null;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const QuizContext = createContext<QuizContextType | null>(null);

const STORAGE_KEY = 'jackie-jeans-quiz';
const DARK_MODE_KEY = 'jackie-jeans-dark';

const initialState: QuizState = {};

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<QuizState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialState;
    } catch {
      return initialState;
    }
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [profile, setProfile] = useState<FitProfile | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem(DARK_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Calculate total steps dynamically based on selected brands
  const totalSteps = 10 + (state.brands?.length || 0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(DARK_MODE_KEY, String(isDarkMode));
    } catch {}
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const updateField = useCallback(<K extends keyof QuizState>(key: K, value: QuizState[K]) => {
    setState(prev => ({ ...prev, [key]: value }));
  }, []);

  const setComplete = useCallback((flowType: 'manual' | 'voice') => {
    const completedProfile: FitProfile = {
      height: state.height || '',
      weight: state.weight,
      waist: state.waist || '',
      hip: state.hip || '',
      waistPreference: state.waistPreference || 'slightly-relaxed',
      waistbandPosition: state.waistbandPosition || 'mid-rise',
      thighFit: state.thighFit || 'relaxed',
      brands: state.brands || [],
      brandSizes: state.brandSizes || [],
      fitFrustration: state.fitFrustration || [],
      completedAt: new Date().toISOString(),
      flowType,
    };
    setProfile(completedProfile);
    try {
      localStorage.setItem('jackie-jeans-profile', JSON.stringify(completedProfile));
    } catch {}
  }, [state]);

  const reset = useCallback(() => {
    setState(initialState);
    setCurrentStep(0);
    setProfile(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('jackie-jeans-profile');
    } catch {}
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  return (
    <QuizContext.Provider value={{
      state,
      updateField,
      setComplete,
      reset,
      currentStep,
      setCurrentStep,
      totalSteps,
      profile,
      isDarkMode,
      toggleDarkMode,
    }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) throw new Error('useQuiz must be used within QuizProvider');
  return context;
}
