import type { VoicePhase } from '../types';
import { BRANDS, JEAN_SIZES, HEIGHTS } from '../data/quizData';

export class VoiceService {
  private recognition: any = null;
  private synthesis: SpeechSynthesis | null = null;
  private isSupported: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognitionAPI =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognitionAPI) {
        this.recognition = new SpeechRecognitionAPI();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.isSupported = true;
      }
      this.synthesis = window.speechSynthesis || null;
    }
  }

  get supported() {
    return this.isSupported;
  }

  speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (!this.synthesis) { resolve(); return; }
      this.synthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      utterance.volume = 1;
      const voices = this.synthesis.getVoices();
      const preferred = voices.find(v =>
        v.name.includes('Samantha') ||
        v.name.includes('Google US English') ||
        v.name.includes('Karen') ||
        (v.lang === 'en-US' && v.localService)
      );
      if (preferred) utterance.voice = preferred;
      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      this.synthesis.speak(utterance);
    });
  }

  stopSpeaking() {
    this.synthesis?.cancel();
  }

  listen(
    onResult: (transcript: string, isFinal: boolean) => void,
    onEnd: () => void,
    onError: (error: string) => void
  ): () => void {
    if (!this.recognition) {
      onError('Speech recognition not supported');
      return () => {};
    }

    this.recognition.onresult = (event: any) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      onResult(transcript.trim(), isFinal);
    };

    this.recognition.onend = onEnd;
    this.recognition.onerror = (event: any) => {
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        onError(event.error);
      }
      onEnd();
    };

    try {
      this.recognition.start();
    } catch {
      onError('Failed to start recognition');
    }

    return () => {
      try { this.recognition?.stop(); } catch {}
    };
  }

  stopListening() {
    try { this.recognition?.stop(); } catch {}
  }
}

// Parse spoken height: "five foot six", "5'6", "five six"
export function parseHeight(text: string): string | null {
  const normalized = text.toLowerCase().trim();

  const wordToNum: Record<string, number> = {
    four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
    zero: 0, one: 1, two: 2, three: 3,
  };

  // "5'6" or "5 6"
  const numericMatch = normalized.match(/(\d)['\s]+(\d+)/);
  if (numericMatch) {
    const feet = parseInt(numericMatch[1]);
    const inches = parseInt(numericMatch[2]);
    const candidate = `${feet}'${inches}"`;
    if (HEIGHTS.includes(candidate)) return candidate;
  }

  // "five foot six" / "five feet six"
  const wordMatch = normalized.match(/(\w+)\s+(?:foot|feet|ft)\s+(\w+)/);
  if (wordMatch) {
    const feet = wordToNum[wordMatch[1]] ?? parseInt(wordMatch[1]);
    const inches = wordToNum[wordMatch[2]] ?? parseInt(wordMatch[2]);
    if (!isNaN(feet) && !isNaN(inches)) {
      const candidate = `${feet}'${inches}"`;
      if (HEIGHTS.includes(candidate)) return candidate;
    }
  }

  return null;
}

// Parse weight from spoken text
export function parseWeight(text: string): string | null {
  const match = text.match(/(\d+)\s*(?:pounds?|lbs?|kg|kilograms?)?/i);
  if (match) return match[1];
  return null;
}

// Parse measurement like "thirty two inches" or "32"
export function parseMeasurement(text: string): string | null {
  const wordToNum: Record<string, number> = {
    twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  };

  const normalized = text.toLowerCase().replace(/\s+inches?/, '').trim();
  const numMatch = normalized.match(/\b(\d+)\b/);
  if (numMatch) return numMatch[1] + '"';

  const parts = normalized.split(/\s+/);
  let total = 0;
  for (const part of parts) {
    if (wordToNum[part] !== undefined) total += wordToNum[part];
  }
  if (total > 0) return total + '"';
  return null;
}

// Parse brands from text
export function parseBrands(text: string): string[] {
  const found: string[] = [];
  const lower = text.toLowerCase();
  for (const brand of BRANDS) {
    if (lower.includes(brand.toLowerCase())) {
      found.push(brand);
    }
  }
  return found;
}

// Parse jean size
export function parseJeanSize(text: string): string | null {
  const numMatch = text.match(/\b(\d+)\b/);
  if (numMatch && JEAN_SIZES.includes(numMatch[1])) return numMatch[1];
  const sizeMatch = text.match(/\b(xs|s\b|m\b|l\b|xl|xxl|xsmall|small|medium|large)\b/i);
  if (sizeMatch) {
    const map: Record<string, string> = {
      xsmall: 'XS', xs: 'XS', small: 'S', s: 'S', medium: 'M', m: 'M',
      large: 'L', l: 'L', xl: 'XL', xxl: 'XXL',
    };
    return map[sizeMatch[1].toLowerCase()] || null;
  }
  return null;
}

export function isAffirmative(text: string): boolean {
  const lower = text.toLowerCase();
  return /\b(yes|yeah|yep|yup|correct|right|exactly|sure|ok|okay|that'?s right)\b/.test(lower);
}

export function isNegative(text: string): boolean {
  const lower = text.toLowerCase();
  return /\b(no|nope|nah|wrong|incorrect)\b/.test(lower);
}

export function isSkip(text: string): boolean {
  return /\b(skip|pass|rather not|don'?t want|no thanks|prefer not)\b/i.test(text);
}

export function isRepeat(text: string): boolean {
  return /\b(repeat|again|say that again|what|pardon|didn'?t hear)\b/i.test(text);
}

export function isBack(text: string): boolean {
  return /\b(back|go back|previous|undo)\b/i.test(text);
}

export const QUESTIONS: Record<VoicePhase, string> = {
  welcome: "Hi! I'm Jackie, your personal fit stylist. I'll ask a few quick questions to find your perfect jeans. Ready to begin?",
  height: "Great! Let's start. What's your height?",
  weight: "Got it! And what's your weight? Feel free to say 'skip' if you'd prefer not to share.",
  waist: "No problem. What's your waist measurement in inches?",
  hip: "Perfect. And your hip measurement?",
  waistPreference: "How do you like your waist to fit? Say 'snug' for a close fit, 'relaxed' for room to breathe, or 'slightly relaxed' for something in between.",
  waistbandPosition: "Do you prefer 'high rise', 'mid rise', or 'low rise' jeans?",
  thighFit: "For the thighs, do you like a 'fitted', 'relaxed', or 'loose' fit?",
  brands: "Almost there! What denim brands do you usually shop? For example, Levi's, Zara, or Gap.",
  brandSizes: "What size do you wear in {brand}?",
  fitFrustration: "Last one. What's your biggest fit frustration? Waist gap, hip tightness, wrong length, thigh fit, rise issues, or other?",
  complete: "Amazing! Your fit profile is ready. You're going to love your Jackie Jeans.",
};
