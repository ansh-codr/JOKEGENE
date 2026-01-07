import { useState, useEffect } from "react";
import { Clock, Star, Sparkles } from "lucide-react";

interface Joke {
  id: number;
  setup: string;
  punchline: string;
  category: string;
}

// Featured jokes for Joke of the Day
const featuredJokes: Joke[] = [
  { id: 101, setup: "Why did the developer go broke?", punchline: "Because he used up all his cache! 💸", category: "programming" },
  { id: 102, setup: "I told my wife she was drawing her eyebrows too high.", punchline: "She looked surprised. 😲", category: "dad" },
  { id: 103, setup: "What's the best thing about Switzerland?", punchline: "I don't know, but the flag is a big plus! 🇨🇭", category: "pun" },
  { id: 104, setup: "Why don't scientists trust atoms?", punchline: "Because they make up everything! ⚛️", category: "random" },
  { id: 105, setup: "I'm on a seafood diet.", punchline: "I see food and I eat it! 🦐", category: "dad" },
  { id: 106, setup: "What do you call a bear with no teeth?", punchline: "A gummy bear! 🐻", category: "random" },
  { id: 107, setup: "Why did the coffee file a police report?", punchline: "It got mugged! ☕", category: "pun" },
];

const JokeOfTheDay = () => {
  const [todaysJoke, setTodaysJoke] = useState<Joke | null>(null);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [showPunchline, setShowPunchline] = useState(false);

  // Get joke based on day of year
  const getJokeForToday = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    const jokeIndex = dayOfYear % featuredJokes.length;
    return featuredJokes[jokeIndex];
  };

  // Calculate time until midnight
  const calculateTimeLeft = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const diff = tomorrow.getTime() - now.getTime();
    
    return {
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  };

  useEffect(() => {
    setTodaysJoke(getJokeForToday());
    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!todaysJoke) return null;

  return (
    <div className="relative overflow-hidden rounded-[40px] bg-gradient-to-br from-primary/20 via-card/90 to-secondary/20 border border-primary/20 shadow-clay-card-hover p-6 sm:p-8">
      {/* Decorative elements */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl animate-clay-breathe" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-secondary/10 rounded-full blur-3xl animate-clay-float animation-delay-2000" />
      
      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-clay-button animate-pulse-glow">
            <Star className="w-6 h-6 text-white fill-current" />
          </div>
          <div>
            <h3 className="font-display font-black text-xl sm:text-2xl text-foreground">
              Joke of the Day
            </h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Featured daily laugh
            </p>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-muted/50 border border-white/5">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-muted-foreground">Next joke in:</span>
          <div className="flex items-center gap-1 font-display font-bold text-foreground">
            <span className="w-8 text-center">{String(timeLeft.hours).padStart(2, '0')}</span>
            <span className="text-primary">:</span>
            <span className="w-8 text-center">{String(timeLeft.minutes).padStart(2, '0')}</span>
            <span className="text-primary">:</span>
            <span className="w-8 text-center">{String(timeLeft.seconds).padStart(2, '0')}</span>
          </div>
        </div>
      </div>

      {/* Joke Content */}
      <div className="relative z-10">
        <p className="font-display font-extrabold text-xl sm:text-2xl md:text-3xl leading-relaxed text-foreground mb-4">
          {todaysJoke.setup}
        </p>
        
        {showPunchline ? (
          <p className="font-display font-black text-xl sm:text-2xl md:text-3xl leading-relaxed text-gradient-neon animate-float-in">
            {todaysJoke.punchline}
          </p>
        ) : (
          <button
            onClick={() => setShowPunchline(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 border border-primary/30 text-primary font-semibold transition-all duration-300 hover:bg-primary/30 hover:-translate-y-0.5 active:scale-95"
          >
            <Star className="w-4 h-4" />
            Reveal Today's Punchline
          </button>
        )}
      </div>
    </div>
  );
};

export default JokeOfTheDay;
