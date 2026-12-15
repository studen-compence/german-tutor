# Gespräch – German voice tutor

🇩🇪 German Tutor AI

An interactive, AI-powered German language learning web application built with Next.js 14 and Google Gemini. Designed to simulate real-life conversations, provide instant bilingual grammar feedback, and help learners progress smoothly from A1 to B2.

✨ Key Features

• 🎙️ Interactive Voice & Text Chat: Speak naturally in German (de-DE) using the browser's built-in Web Speech API with Auto-listen mode for hands-free conversation, or type your messages manually.
• 🔊 Adaptive German Text-to-Speech: Listens back to the tutor's responses with automatic playback speed adjustment based on your level (0.72× for A1 up to 1.0× for B2) and a replay button on every message.
• 📝 Instant Grammar & Tip Cards: Every message you send is analyzed for grammar, articles (der / die / das), prepositions, and word order—displaying clear wrong → right corrections and more natural native phrasing.
• 🌐 Bilingual Feedback (English & Arabic): Toggle explanation languages seamlessly between English and Arabic (with automatic right-to-left layout support).
• 📖 Instant Word Lookup: Tap any German word in the chat to inspect its translation, grammatical article, and plural form.
• 🗂️ Personal Review List: Bookmark mistakes and new vocabulary into a local practice deck (localStorage) featuring a blur-to-reveal flashcard mode.
• 🎭 Roleplay Scenarios & CEFR Levels: Practice tailored conversations across A1, A2, B1, and B2 levels with preset scenarios (Café, Job Interview / Ausbildung, Doctor's Visit, Daily Small Talk) or define your own custom scenario.

🛠️ Tech Stack

• Framework: Next.js 14 (App Router)
• Styling: Tailwind CSS & Lucide Icons
• AI Engine: Google Gemini API (with optional OpenAI support)
• Speech & Audio: Native Browser Web Speech API (SpeechRecognition & speechSynthesis)
• Deployment: Vercel

🚀 Getting Started (Local Setup)


1. Clone the repository

bash
git clone https://github.com/studen-compence/german-tutor.git
cd german-tutor
Utilisez le code avec précaution.

2. Install dependencies

bash
npm install
Utilisez le code avec précaution.

3. Configure environment variables

Copy the example environment file and add your free API key from Google AI Studio:
bash
cp .env.example .env.local
Utilisez le code avec précaution.
Edit .env.local:
env
LLM_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
Utilisez le code avec précaution.

4. Run the development server

bash
npm run dev
Utilisez le code avec précaution.
Open http://localhost:3000 in Microsoft Edge or Google Chrome (recommended for best German voice recognition and natural TTS quality).

☁️ Deployment on Vercel

1. Push this repository to GitHub.
2. Import the project into Vercel.
3. Add the environment variables (LLM_PROVIDER, GEMINI_API_KEY, GEMINI_MODEL) in the Vercel project settings.
4. Click Deploy to generate a shareable live URL for learners.

📁 Project Structure

Afficher le code
Télécharger le diagramme au format SVG

📄 License

This project is open-source and intended for educational and personal language-learning purposes.

1. `npm install`
2. `cp .env.example .env.local` and add your API key (Gemini or OpenAI)
3. `npm run dev` → http://localhost:3000

Voice input works in Chrome, Edge and Safari (not Firefox). Allow microphone access when asked.
