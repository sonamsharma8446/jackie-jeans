export const HEIGHTS = [
  "4'10\"", "4'11\"",
  "5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"", "5'5\"", "5'6\"",
  "5'7\"", "5'8\"", "5'9\"", "5'10\"", "5'11\"",
  "6'0\"", "6'1\"", "6'2\"",
];

export const WAIST_SIZES = Array.from({ length: 29 }, (_, i) => `${i + 24}"`);
export const HIP_SIZES = Array.from({ length: 29 }, (_, i) => `${i + 32}"`);

export const BRANDS = [
  "Levi's",
  "Wrangler",
  "Lee",
  "American Eagle",
  "Gap",
  "Diesel",
  "Calvin Klein",
  "Zara",
  "H&M",
  "Madewell",
  "Old Navy",
  "Lucky Brand",
  "True Religion",
  "Guess",
  "Uniqlo",
  "Abercrombie & Fitch",
  "Mango",
  "Pepe Jeans",
  "Lee Cooper",
  "Jack & Jones",
];

export const JEAN_SIZES = [
  "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "36", "38", "40",
  "XS", "S", "M", "L", "XL", "XXL",
  "0", "2", "4", "6", "8", "10", "12", "14",
];

export const WAIST_PREFERENCES = [
  { value: "snug", label: "Snug", description: "Holds perfectly in place, no shifting" },
  { value: "slightly-relaxed", label: "Slightly Relaxed", description: "A little room to breathe" },
  { value: "relaxed", label: "Relaxed", description: "Comfortable, loose around the waist" },
] as const;

export const WAISTBAND_POSITIONS = [
  { value: "high-rise", label: "High Rise", description: "Above the belly button", emoji: "⬆️" },
  { value: "mid-rise", label: "Mid Rise", description: "At the natural waist", emoji: "➡️" },
  { value: "low-rise", label: "Low Rise", description: "Below the hip bones", emoji: "⬇️" },
] as const;

export const THIGH_FITS = [
  { value: "fitted", label: "Fitted", description: "Hugs the thigh" },
  { value: "relaxed", label: "Relaxed", description: "Room to move comfortably" },
  { value: "loose", label: "Loose", description: "Plenty of space" },
] as const;

export const FIT_FRUSTRATIONS = [
  { value: "waist-gap", label: "Waist Gap", icon: "🔓", description: "Too much space at the back waist" },
  { value: "hip-tightness", label: "Hip Tightness", icon: "😬", description: "Jeans pull or feel tight at hips" },
  { value: "wrong-length", label: "Wrong Length", icon: "📏", description: "Always too long or too short" },
  { value: "thigh-fit", label: "Thigh Fit", icon: "🦵", description: "Too tight or too baggy through thighs" },
  { value: "rise", label: "Rise Issues", icon: "↕️", description: "Too high or too low in the rise" },
  { value: "other", label: "Other", icon: "🤷", description: "Something else entirely" },
] as const;
