import { Sparkles } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";

const dailyPuns = [
  "Why don't scientists trust atoms? Because they make up everything! 🔬",
  "I'm reading a book about anti-gravity. It's impossible to put down! 📚",
  "Why did the scarecrow win an award? He was outstanding in his field! 🌾",
  "I used to hate facial hair, but then it grew on me. 🧔",
  "What do you call a fake noodle? An impasta! 🍝",
];

const Header = () => {
  const { user, isReady, signInWithGoogle, signOutUser, firebaseEnabled } = useAuth();

  return (
    <header className="relative z-50">
      {/* Main Header */}
      <div className="container mx-auto px-4 py-6">
        <div className="glass-card shadow-clay-card p-4 sm:p-6 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center shadow-clay-button animate-pulse-glow">
                <span className="text-2xl sm:text-3xl">😂</span>
              </div>
              <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-secondary animate-bounce-soft" />
            </div>
            <div>
              <h1 className="font-display font-black text-xl sm:text-2xl text-gradient-neon">
                JokeBox
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                Infinite Laughs
              </p>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex px-4 py-2 rounded-xl bg-muted/50 text-sm font-medium text-muted-foreground">
              🎯 10,000+ Jokes
            </div>

            {firebaseEnabled && isReady && (
              <>
                {user ? (
                  <button
                    onClick={() => void signOutUser()}
                    className="px-4 py-2 rounded-xl bg-muted/50 border border-white/5 text-sm font-semibold text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
                    title={user.email ?? "Signed in"}
                  >
                    Sign out
                  </button>
                ) : (
                  <button
                    onClick={() => void signInWithGoogle()}
                    className="px-4 py-2 rounded-xl bg-muted/50 border border-white/5 text-sm font-semibold text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
                  >
                    Sign in
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Daily Pun Ticker */}
      <div className="overflow-hidden bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border-y border-white/5 py-3">
        <div className="flex ticker-scroll">
          {[...dailyPuns, ...dailyPuns].map((pun, index) => (
            <div 
              key={index}
              className="flex items-center gap-4 px-8 whitespace-nowrap"
            >
              <span className="text-primary">✨</span>
              <span className="text-sm sm:text-base font-medium text-foreground/80">{pun}</span>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
