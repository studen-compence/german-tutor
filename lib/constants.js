export const LEVELS = [
  { id: 'A1', label: 'A1', hint: 'Beginner', rate: 0.72 },
  { id: 'A2', label: 'A2', hint: 'Elementary', rate: 0.82 },
  { id: 'B1', label: 'B1', hint: 'Intermediate', rate: 0.92 },
  { id: 'B2', label: 'B2', hint: 'Upper-intermediate', rate: 1.0 },
];

export const SCENARIOS = [
  {
    id: 'smalltalk',
    title: 'Daily small talk',
    blurb: 'Hobbies, weather, weekend plans',
    prompt:
      'Casual small talk with a friendly new acquaintance: introductions, hobbies, daily routine, weather, weekend plans.',
  },
  {
    id: 'cafe',
    title: 'Ordering at a café',
    blurb: 'Drinks, cake, paying the bill',
    prompt:
      'The learner is a customer in a German café. You are the waiter/waitress. Take the order, suggest drinks and cake, ask about extras, and handle the bill (zusammen oder getrennt?).',
  },
  {
    id: 'interview',
    title: 'Job interview / Ausbildung',
    blurb: 'Introduce yourself, strengths, goals',
    prompt:
      'A job interview for an Ausbildung or entry-level job in Germany. You are the friendly HR manager. Ask about background, motivation, strengths, availability and questions the learner has.',
  },
  {
    id: 'doctor',
    title: "Doctor's appointment",
    blurb: 'Symptoms, advice, prescriptions',
    prompt:
      'A doctor\'s appointment in Germany. You are the doctor (or the receptionist at the start). Ask about symptoms, how long they last, allergies, give simple advice and explain a prescription.',
  },
];

export const FEEDBACK_LANGS = [
  { id: 'en', label: 'English' },
  { id: 'ar', label: 'العربية' },
];
