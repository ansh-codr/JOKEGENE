import { useState, useEffect, useCallback } from "react";
import { Heart, Copy, Share2, RefreshCw, Check, ThumbsUp, ThumbsDown, Dices } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { soundEffects } from "@/lib/soundEffects";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import type { JokeCategory } from "./CategoryFilter";
import { useFavorites } from "@/favorites/FavoritesContext";
import { generateJokeWithGemini } from "@/lib/gemini";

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

const jokeDatabase: Joke[] = [
  // Dad Jokes
  { id: 1, setup: "Why don't eggs tell jokes?", punchline: "They'd crack each other up!", category: "dad" },
  { id: 2, setup: "I'm afraid for the calendar.", punchline: "Its days are numbered.", category: "dad" },
  { id: 3, setup: "Why do fathers take an extra pair of socks when they go golfing?", punchline: "In case they get a hole in one!", category: "dad" },
  { id: 4, setup: "What do you call a fish without eyes?", punchline: "A fsh!", category: "dad" },
  { id: 5, setup: "I used to hate facial hair...", punchline: "But then it grew on me.", category: "dad" },
  
  // Programming Jokes
  { id: 6, setup: "Why do programmers prefer dark mode?", punchline: "Because light attracts bugs!", category: "programming" },
  { id: 7, setup: "A SQL query walks into a bar, walks up to two tables and asks...", punchline: "'Can I join you?'", category: "programming" },
  { id: 8, setup: "Why do Java developers wear glasses?", punchline: "Because they can't C#!", category: "programming" },
  { id: 9, setup: "How many programmers does it take to change a light bulb?", punchline: "None, that's a hardware problem.", category: "programming" },
  { id: 10, setup: "What's a programmer's favorite hangout place?", punchline: "Foo Bar!", category: "programming" },
  
  // Puns
  { id: 11, setup: "I'm reading a book about anti-gravity.", punchline: "It's impossible to put down!", category: "pun" },
  { id: 12, setup: "Did you hear about the claustrophobic astronaut?", punchline: "He just needed a little space.", category: "pun" },
  { id: 13, setup: "I used to be a banker,", punchline: "but I lost interest.", category: "pun" },
  { id: 14, setup: "What do you call a fake noodle?", punchline: "An impasta!", category: "pun" },
  { id: 15, setup: "Time flies like an arrow.", punchline: "Fruit flies like a banana.", category: "pun" },
  
  // Dark Humor
  { id: 16, setup: "I have a fish that can breakdance!", punchline: "Only for 20 seconds though, and only once.", category: "dark" },
  { id: 17, setup: "My grandfather has the heart of a lion", punchline: "and a lifetime ban from the zoo.", category: "dark" },
  { id: 18, setup: "I have a stepladder.", punchline: "I never knew my real ladder.", category: "dark" },
  { id: 19, setup: "I told my wife she was drawing her eyebrows too high.", punchline: "She looked surprised.", category: "dark" },
  { id: 20, setup: "Why don't cannibals eat clowns?", punchline: "Because they taste funny.", category: "dark" },
  
  // Random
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

interface JokeCardProps {
  activeCategories: JokeCategory[];
}

const JokeCard = ({ activeCategories }: JokeCardProps) => {
  const [currentJoke, setCurrentJoke] = useState<Joke | null>(null);
  const [ratings, setRatings] = useState<JokeRatings>({});
  const [showPunchline, setShowPunchline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDrumRolling, setIsDrumRolling] = useState(false);
  const [isSlotMachine, setIsSlotMachine] = useState(false);
  const [slotDisplayJoke, setSlotDisplayJoke] = useState<Joke | null>(null);

  const favorites = useFavorites();

  // Load ratings from localStorage
  useEffect(() => {
    const savedRatings = localStorage.getItem("jokeRatings");
    if (savedRatings) {
      setRatings(JSON.parse(savedRatings));
    }
    
    generateNewJoke();
  }, []);

  // Filter jokes based on active categories
  const getFilteredJokes = () => {
    if (activeCategories.length === 0) return jokeDatabase;
    return jokeDatabase.filter(joke => activeCategories.includes(joke.category));
  };

  const generateNewJoke = useCallback(async () => {
    if (isLoading || isSlotMachine) return;
    setIsLoading(true);
    setShowPunchline(false);
    
    // Play click sound
    soundEffects.playClick();

    try {
      await new Promise((r) => setTimeout(r, 400));

      const categoryLabel =
        activeCategories.length === 1
          ? categoryLabels[activeCategories[0]]
          : activeCategories.length > 1
            ? "Mix of: " + activeCategories.map((c) => categoryLabels[c]).join(", ")
            : undefined;

      const ai = await generateJokeWithGemini({ categoryLabel });
      if (ai) {
        const fallbackCategory: JokeCategory = activeCategories[0] ?? "random";
        setCurrentJoke({
          id: Date.now(),
          setup: ai.setup,
          punchline: ai.punchline,
          category: fallbackCategory,
        });
        return;
      }

      const filteredJokes = getFilteredJokes();
      const availableJokes = filteredJokes.filter((j) => j.id !== currentJoke?.id);
      const jokes = availableJokes.length > 0 ? availableJokes : filteredJokes;
      const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];
      setCurrentJoke(randomJoke);
    } catch (e) {
      const filteredJokes = getFilteredJokes();
      const randomJoke = filteredJokes[Math.floor(Math.random() * filteredJokes.length)];
      setCurrentJoke(randomJoke);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, isSlotMachine, currentJoke, activeCategories]);

  const generateRandomJoke = async () => {
    if (isSlotMachine || isLoading) return;
    
    setIsSlotMachine(true);
    setShowPunchline(false);
    soundEffects.playSlotMachine();
    
    // Rapid cycling through jokes
    const duration = 2000;
    const startTime = Date.now();
    
    const cycleJokes = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        const randomJoke = jokeDatabase[Math.floor(Math.random() * jokeDatabase.length)];
        setSlotDisplayJoke(randomJoke);
        
        // Slow down the cycling as we approach the end
        const progress = elapsed / duration;
        const delay = 50 + progress * 200;
        setTimeout(cycleJokes, delay);
      } else {
        // Final selection
        const finalJoke = jokeDatabase[Math.floor(Math.random() * jokeDatabase.length)];
        setCurrentJoke(finalJoke);
        setSlotDisplayJoke(null);
        setIsSlotMachine(false);
        soundEffects.playJackpot();
      }
    };
    
    cycleJokes();
  };

  const revealPunchline = useCallback(async () => {
    if (showPunchline || !currentJoke || isDrumRolling) return;
    
    // Play drum roll then rimshot
    setIsDrumRolling(true);
    await soundEffects.playDrumRoll(1.2);
    
    setTimeout(async () => {
      setShowPunchline(true);
      setIsDrumRolling(false);
      await soundEffects.playRimshot();
    }, 1200);
  }, [showPunchline, currentJoke, isDrumRolling]);

  const handleVoteUp = useCallback(() => {
    if (currentJoke) handleVote('up');
  }, [currentJoke, ratings]);

  const handleVoteDown = useCallback(() => {
    if (currentJoke) handleVote('down');
  }, [currentJoke, ratings]);

  const handleVote = async (voteType: 'up' | 'down') => {
    if (!currentJoke) return;
    
    const currentRating = ratings[currentJoke.id] || { upvotes: 0, downvotes: 0, userVote: null };
    
    const newRating = { ...currentRating };
    
    // If user already voted the same way, remove vote
    if (currentRating.userVote === voteType) {
      newRating.userVote = null;
      if (voteType === 'up') newRating.upvotes--;
      else newRating.downvotes--;
    } 
    // If user voted opposite way, switch vote
    else if (currentRating.userVote !== null) {
      if (voteType === 'up') {
        newRating.upvotes++;
        newRating.downvotes--;
      } else {
        newRating.upvotes--;
        newRating.downvotes++;
      }
      newRating.userVote = voteType;
      
      // Play sound
      if (voteType === 'up') await soundEffects.playUpvote();
      else await soundEffects.playDownvote();
    }
    // First vote
    else {
      newRating.userVote = voteType;
      if (voteType === 'up') newRating.upvotes++;
      else newRating.downvotes++;
      
      // Play sound
      if (voteType === 'up') await soundEffects.playUpvote();
      else await soundEffects.playDownvote();
    }
    
    const newRatings = { ...ratings, [currentJoke.id]: newRating };
    setRatings(newRatings);
    localStorage.setItem("jokeRatings", JSON.stringify(newRatings));
  };

  const toggleFavorite = useCallback(() => {
    if (!currentJoke) return;
    
    soundEffects.playClick();

    void favorites.toggleFavorite(currentJoke.id);
  }, [currentJoke, favorites]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNewJoke: generateNewJoke,
    onRevealPunchline: revealPunchline,
    onToggleFavorite: toggleFavorite,
    onVoteUp: handleVoteUp,
    onVoteDown: handleVoteDown,
    enabled: !isSlotMachine,
  });

  const copyToClipboard = async () => {
    if (!currentJoke) return;
    
    soundEffects.playClick();
    
    const jokeText = `${currentJoke.setup}\n${currentJoke.punchline}`;
    await navigator.clipboard.writeText(jokeText);
    setCopied(true);
    
    toast({ description: "Joke copied to clipboard! 📋" });
    
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTwitter = () => {
    if (!currentJoke) return;
    soundEffects.playClick();
    const text = encodeURIComponent(`${currentJoke.setup} ${currentJoke.punchline} 😂\n\nvia JokeBox`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
  };

  const shareToWhatsApp = () => {
    if (!currentJoke) return;
    soundEffects.playClick();
    const text = encodeURIComponent(`${currentJoke.setup}\n${currentJoke.punchline} 😂`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const isFavorite = currentJoke ? favorites.isFavorite(currentJoke.id) : false;
  const currentRating = currentJoke ? (ratings[currentJoke.id] || { upvotes: 0, downvotes: 0, userVote: null }) : null;
  const netScore = currentRating ? currentRating.upvotes - currentRating.downvotes : 0;

  return (
    <div className="relative">
      {/* Main Joke Card */}
      <div className="glass-card shadow-clay-card p-6 sm:p-10 transition-all duration-500 hover:shadow-clay-card-hover group">
        {/* Top Row: Category & Rating */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          {/* Category Badge */}
          {currentJoke && (
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold badge-${currentJoke.category}`}>
              <span>{categoryEmojis[currentJoke.category]}</span>
              <span>{categoryLabels[currentJoke.category]}</span>
            </div>
          )}

          {/* Rating Display */}
          {currentJoke && currentRating && (
            <div className="flex items-center gap-3">
              {/* Upvote */}
              <button
                onClick={() => handleVote('up')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
                  currentRating.userVote === 'up'
                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                    : 'bg-muted/30 border-white/5 text-muted-foreground hover:bg-emerald-500/10 hover:text-emerald-400'
                }`}
              >
                <ThumbsUp className={`w-4 h-4 ${currentRating.userVote === 'up' ? 'fill-current' : ''}`} />
                <span className="text-sm">{currentRating.upvotes}</span>
              </button>

              {/* Score Indicator */}
              <div className={`px-3 py-2 rounded-xl font-display font-bold text-sm ${
                netScore > 0 
                  ? 'bg-emerald-500/10 text-emerald-400' 
                  : netScore < 0 
                    ? 'bg-rose-500/10 text-rose-400'
                    : 'bg-muted/30 text-muted-foreground'
              }`}>
                {netScore > 0 ? '+' : ''}{netScore}
              </div>

              {/* Downvote */}
              <button
                onClick={() => handleVote('down')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
                  currentRating.userVote === 'down'
                    ? 'bg-rose-500/20 border-rose-500/30 text-rose-400'
                    : 'bg-muted/30 border-white/5 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-400'
                }`}
              >
                <ThumbsDown className={`w-4 h-4 ${currentRating.userVote === 'down' ? 'fill-current' : ''}`} />
                <span className="text-sm">{currentRating.downvotes}</span>
              </button>
            </div>
          )}
        </div>

        {/* Joke Content */}
        <div className="min-h-[200px] flex flex-col justify-center">
          {isSlotMachine ? (
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="flex items-center gap-3">
                <Dices className="w-8 h-8 text-primary animate-spin" />
                <span className="text-xl font-bold text-gradient-neon animate-pulse">🎰 Spinning...</span>
              </div>
              {slotDisplayJoke && (
                <p className="font-display font-extrabold text-xl sm:text-2xl leading-relaxed text-foreground/50 text-center animate-pulse">
                  {slotDisplayJoke.setup}
                </p>
              )}
            </div>
          ) : isLoading ? (
            <div className="flex items-center justify-center gap-3">
              <RefreshCw className="w-6 h-6 text-primary animate-spin" />
              <span className="text-muted-foreground font-medium">Finding a good one...</span>
            </div>
          ) : currentJoke ? (
            <>
              {/* Setup */}
              <p className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl leading-relaxed text-foreground mb-6 animate-float-in">
                {currentJoke.setup}
              </p>
              
              {/* Punchline */}
              {showPunchline ? (
                <p className="font-display font-black text-2xl sm:text-3xl md:text-4xl leading-relaxed text-gradient-neon animate-float-in">
                  {currentJoke.punchline}
                </p>
              ) : (
                <button
                  onClick={revealPunchline}
                  disabled={isDrumRolling}
                  className={`self-start px-6 py-3 rounded-2xl border text-muted-foreground font-semibold transition-all duration-300 active:scale-95 ${
                    isDrumRolling 
                      ? 'bg-primary/20 border-primary/30 text-primary animate-pulse' 
                      : 'bg-muted/50 border-white/10 hover:bg-muted hover:text-foreground hover:-translate-y-1'
                  }`}
                >
                  {isDrumRolling ? '🥁 Drum roll...' : '👆 Tap to reveal punchline'}
                </button>
              )}
            </>
          ) : null}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 mt-8 pt-6 border-t border-white/5">
          {/* Favorite */}
          <button
            onClick={toggleFavorite}
            className={`flex items-center gap-2 px-4 py-3 rounded-2xl border font-semibold transition-all duration-300 hover:-translate-y-1 active:scale-95 ${
              isFavorite 
                ? 'bg-rose-500/20 border-rose-500/30 text-rose-400 shadow-clay-glow-pink' 
                : 'bg-muted/30 border-white/5 text-muted-foreground hover:bg-muted/50'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            <span className="hidden sm:inline">{isFavorite ? 'Saved' : 'Save'}</span>
          </button>

          {/* Copy */}
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-muted/30 border border-white/5 text-muted-foreground font-semibold transition-all duration-300 hover:bg-muted/50 hover:-translate-y-1 active:scale-95"
          >
            {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          {/* Share Dropdown */}
          <div className="flex items-center gap-2">
            <button
              onClick={shareToTwitter}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-muted/30 border border-white/5 text-muted-foreground font-semibold transition-all duration-300 hover:bg-[#1DA1F2]/20 hover:text-[#1DA1F2] hover:border-[#1DA1F2]/30 hover:-translate-y-1 active:scale-95"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </button>
            
            <button
              onClick={shareToWhatsApp}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-muted/30 border border-white/5 text-muted-foreground font-semibold transition-all duration-300 hover:bg-[#25D366]/20 hover:text-[#25D366] hover:border-[#25D366]/30 hover:-translate-y-1 active:scale-95"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Action Buttons - Floating Below */}
      <div className="flex flex-wrap justify-center gap-3 -mt-7 relative z-10">
        <button
          onClick={generateNewJoke}
          disabled={isLoading || isSlotMachine}
          className="group flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-br from-primary/90 to-primary text-primary-foreground font-display font-bold text-base sm:text-lg shadow-clay-button transition-all duration-300 hover:shadow-clay-button-hover hover:-translate-y-1 active:scale-[0.92] active:shadow-clay-pressed disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-5 h-5 transition-transform duration-300 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180'}`} />
          <span className="hidden sm:inline">New Joke</span>
          <kbd className="hidden md:inline-flex items-center px-2 py-0.5 rounded bg-white/20 text-xs font-mono">Space</kbd>
        </button>
        
        <button
          onClick={generateRandomJoke}
          disabled={isLoading || isSlotMachine}
          className="group flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-br from-amber-500/90 to-amber-600 text-white font-display font-bold text-base sm:text-lg shadow-clay-button transition-all duration-300 hover:shadow-clay-button-hover hover:-translate-y-1 active:scale-[0.92] active:shadow-clay-pressed disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Dices className={`w-5 h-5 transition-transform duration-300 ${isSlotMachine ? 'animate-spin' : 'group-hover:rotate-12'}`} />
          <span className="hidden sm:inline">Random</span>
          <span className="text-lg">🎰</span>
        </button>
      </div>

      {/* Keyboard Shortcuts Hint */}
      <div className="flex justify-center mt-4">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground/60">
          <span className="hidden md:inline">Shortcuts:</span>
          <kbd className="px-1.5 py-0.5 rounded bg-muted/30 font-mono">Space</kbd>
          <span className="hidden sm:inline">new</span>
          <span className="text-muted-foreground/30">•</span>
          <kbd className="px-1.5 py-0.5 rounded bg-muted/30 font-mono">Enter</kbd>
          <span className="hidden sm:inline">reveal</span>
          <span className="text-muted-foreground/30">•</span>
          <kbd className="px-1.5 py-0.5 rounded bg-muted/30 font-mono">F</kbd>
          <span className="hidden sm:inline">favorite</span>
          <span className="text-muted-foreground/30">•</span>
          <kbd className="px-1.5 py-0.5 rounded bg-muted/30 font-mono">↑↓</kbd>
          <span className="hidden sm:inline">vote</span>
        </div>
      </div>
    </div>
  );
};

export default JokeCard;
