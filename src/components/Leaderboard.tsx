import { useState, useEffect } from "react";
import { Trophy, TrendingUp, TrendingDown, Medal } from "lucide-react";
import type { JokeCategory } from "./CategoryFilter";

interface Joke {
  id: number;
  setup: string;
  punchline: string;
  category: JokeCategory;
}

interface JokeRatings {
  [jokeId: number]: {
    upvotes: number;
    downvotes: number;
    userVote: 'up' | 'down' | null;
  };
}

// Same joke database - in a real app this would be shared/imported
const jokeDatabase: Joke[] = [
  { id: 1, setup: "Why don't eggs tell jokes?", punchline: "They'd crack each other up!", category: "dad" },
  { id: 2, setup: "I'm afraid for the calendar.", punchline: "Its days are numbered.", category: "dad" },
  { id: 3, setup: "Why do fathers take an extra pair of socks when they go golfing?", punchline: "In case they get a hole in one!", category: "dad" },
  { id: 4, setup: "What do you call a fish without eyes?", punchline: "A fsh!", category: "dad" },
  { id: 5, setup: "I used to hate facial hair...", punchline: "But then it grew on me.", category: "dad" },
  { id: 6, setup: "Why do programmers prefer dark mode?", punchline: "Because light attracts bugs!", category: "programming" },
  { id: 7, setup: "A SQL query walks into a bar, walks up to two tables and asks...", punchline: "'Can I join you?'", category: "programming" },
  { id: 8, setup: "Why do Java developers wear glasses?", punchline: "Because they can't C#!", category: "programming" },
  { id: 9, setup: "How many programmers does it take to change a light bulb?", punchline: "None, that's a hardware problem.", category: "programming" },
  { id: 10, setup: "What's a programmer's favorite hangout place?", punchline: "Foo Bar!", category: "programming" },
  { id: 11, setup: "I'm reading a book about anti-gravity.", punchline: "It's impossible to put down!", category: "pun" },
  { id: 12, setup: "Did you hear about the claustrophobic astronaut?", punchline: "He just needed a little space.", category: "pun" },
  { id: 13, setup: "I used to be a banker,", punchline: "but I lost interest.", category: "pun" },
  { id: 14, setup: "What do you call a fake noodle?", punchline: "An impasta!", category: "pun" },
  { id: 15, setup: "Time flies like an arrow.", punchline: "Fruit flies like a banana.", category: "pun" },
  { id: 16, setup: "I have a fish that can breakdance!", punchline: "Only for 20 seconds though, and only once.", category: "dark" },
  { id: 17, setup: "My grandfather has the heart of a lion", punchline: "and a lifetime ban from the zoo.", category: "dark" },
  { id: 18, setup: "I have a stepladder.", punchline: "I never knew my real ladder.", category: "dark" },
  { id: 19, setup: "I told my wife she was drawing her eyebrows too high.", punchline: "She looked surprised.", category: "dark" },
  { id: 20, setup: "Why don't cannibals eat clowns?", punchline: "Because they taste funny.", category: "dark" },
  { id: 21, setup: "What do you call a bear with no teeth?", punchline: "A gummy bear!", category: "random" },
  { id: 22, setup: "Why don't oysters share?", punchline: "Because they're shellfish!", category: "random" },
  { id: 23, setup: "What did the ocean say to the beach?", punchline: "Nothing, it just waved.", category: "random" },
  { id: 24, setup: "Why can't you trust atoms?", punchline: "They make up everything!", category: "random" },
  { id: 25, setup: "What do you call a dinosaur that crashes their car?", punchline: "Tyrannosaurus Wrecks!", category: "random" },
];

const categoryEmojis: Record<JokeCategory, string> = {
  dad: "👨",
  programming: "💻",
  pun: "🎭",
  dark: "🌑",
  random: "🎲",
};

const categoryLabels: Record<JokeCategory, string> = {
  dad: "Dad Joke",
  programming: "Programming",
  pun: "Pun",
  dark: "Dark Humor",
  random: "Random",
};

const getMedalIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <span className="text-2xl">🥇</span>;
    case 2:
      return <span className="text-2xl">🥈</span>;
    case 3:
      return <span className="text-2xl">🥉</span>;
    default:
      return <span className="w-8 h-8 flex items-center justify-center rounded-full bg-muted/50 text-muted-foreground font-bold text-sm">{rank}</span>;
  }
};

const Leaderboard = () => {
  const [ratings, setRatings] = useState<JokeRatings>({});

  useEffect(() => {
    const savedRatings = localStorage.getItem("jokeRatings");
    if (savedRatings) {
      setRatings(JSON.parse(savedRatings));
    }

    // Listen for storage changes
    const handleStorageChange = () => {
      const updatedRatings = localStorage.getItem("jokeRatings");
      if (updatedRatings) {
        setRatings(JSON.parse(updatedRatings));
      }
    };

    window.addEventListener("storage", handleStorageChange);
    
    // Also poll for local changes (same tab)
    const interval = setInterval(() => {
      const updatedRatings = localStorage.getItem("jokeRatings");
      if (updatedRatings) {
        const parsed = JSON.parse(updatedRatings);
        if (JSON.stringify(parsed) !== JSON.stringify(ratings)) {
          setRatings(parsed);
        }
      }
    }, 1000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Get top 10 jokes by score
  const rankedJokes = jokeDatabase
    .map(joke => {
      const rating = ratings[joke.id] || { upvotes: 0, downvotes: 0, userVote: null };
      const score = rating.upvotes - rating.downvotes;
      return { ...joke, score, upvotes: rating.upvotes, downvotes: rating.downvotes };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  const hasVotes = Object.keys(ratings).length > 0;

  return (
    <div className="glass-card shadow-clay-card p-6 sm:p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-clay-button">
          <Trophy className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-display font-bold text-xl text-foreground">Top 10 Jokes</h3>
          <p className="text-sm text-muted-foreground">Highest rated by the community</p>
        </div>
      </div>

      {/* Leaderboard List */}
      {!hasVotes ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No votes yet! Be the first to rate jokes.</p>
          <p className="text-sm text-muted-foreground/60 mt-2">Use ↑/↓ arrow keys or click vote buttons</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rankedJokes.map((joke, index) => (
            <div
              key={joke.id}
              className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 ${
                index === 0 
                  ? 'bg-amber-500/10 border-amber-500/20' 
                  : index === 1 
                    ? 'bg-slate-400/10 border-slate-400/20'
                    : index === 2
                      ? 'bg-amber-700/10 border-amber-700/20'
                      : 'bg-muted/30 border-white/5'
              }`}
            >
              {/* Rank */}
              <div className="flex-shrink-0">
                {getMedalIcon(index + 1)}
              </div>

              {/* Joke Info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate text-sm sm:text-base">
                  {joke.setup}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full badge-${joke.category}`}>
                    {categoryEmojis[joke.category]} {categoryLabels[joke.category]}
                  </span>
                </div>
              </div>

              {/* Score */}
              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="flex items-center gap-1 text-emerald-400">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm font-semibold">{joke.upvotes}</span>
                </div>
                <div className="flex items-center gap-1 text-rose-400">
                  <TrendingDown className="w-4 h-4" />
                  <span className="text-sm font-semibold">{joke.downvotes}</span>
                </div>
                <div className={`ml-2 px-3 py-1 rounded-xl font-display font-bold text-sm ${
                  joke.score > 0 
                    ? 'bg-emerald-500/20 text-emerald-400' 
                    : joke.score < 0 
                      ? 'bg-rose-500/20 text-rose-400'
                      : 'bg-muted/50 text-muted-foreground'
                }`}>
                  {joke.score > 0 ? '+' : ''}{joke.score}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Keyboard Hint */}
      <div className="mt-6 pt-4 border-t border-white/5">
        <p className="text-xs text-muted-foreground/60 text-center">
          💡 Tip: Use <kbd className="px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground font-mono">↑</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground font-mono">↓</kbd> to vote on jokes
        </p>
      </div>
    </div>
  );
};

export default Leaderboard;
