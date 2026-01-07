import { useState, useEffect } from "react";
import { Heart, Trash2, X } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";
import { useFavorites } from "@/favorites/FavoritesContext";
import type { JokeCategory } from "./CategoryFilter";

interface Joke {
  id: number;
  setup: string;
  punchline: string;
  category: JokeCategory;
}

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

interface FavoritesPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const FavoritesPanel = ({ isOpen, onClose }: FavoritesPanelProps) => {
  const { user, signInWithGoogle, firebaseEnabled } = useAuth();
  const favorites = useFavorites();
  const [favoriteJokes, setFavoriteJokes] = useState<Joke[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setFavoriteJokes(jokeDatabase.filter((joke) => favorites.favoriteIds.includes(joke.id)));
  }, [isOpen, favorites.favoriteIds]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="relative w-full max-w-md h-[calc(100vh-2rem)] sm:h-[calc(100vh-3rem)] glass-card shadow-clay-card-hover overflow-hidden animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center shadow-clay-glow-pink">
              <Heart className="w-5 h-5 text-white fill-current" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-foreground">
                Your Favorites
              </h2>
              <p className="text-sm text-muted-foreground">
                {favoriteJokes.length} saved jokes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto h-[calc(100%-8rem)]">
          {!firebaseEnabled ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                <Heart className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground mb-2">
                Favorites unavailable
              </h3>
              <p className="text-muted-foreground text-sm">
                Configure Firebase to enable saving favorites.
              </p>
            </div>
          ) : !user ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                <Heart className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground mb-2">
                Sign in to save favorites
              </h3>
              <p className="text-muted-foreground text-sm mb-6">
                You can browse jokes freely. Sign in only if you want to store favorites.
              </p>
              <button
                onClick={() => void signInWithGoogle()}
                className="px-6 py-3 rounded-2xl bg-muted/50 border border-white/10 text-foreground font-semibold hover:bg-muted transition-colors"
              >
                Sign in with Google
              </button>
            </div>
          ) : favoriteJokes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                <Heart className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground mb-2">
                No favorites yet
              </h3>
              <p className="text-muted-foreground text-sm">
                Tap the heart button on any joke to save it here!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {favoriteJokes.map((joke) => (
                <div 
                  key={joke.id}
                  className="p-4 rounded-2xl bg-muted/30 border border-white/5 group hover:bg-muted/50 transition-colors"
                >
                  <p className="font-semibold text-foreground text-sm mb-1">
                    {joke.setup}
                  </p>
                  <p className="text-primary text-sm font-medium mb-3">
                    {joke.punchline}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-1 rounded-lg badge-${joke.category}`}>
                      {joke.category}
                    </span>
                    <button
                      onClick={() => void favorites.removeFavorite(joke.id)}
                      className="p-2 rounded-lg bg-destructive/10 text-destructive opacity-0 group-hover:opacity-100 hover:bg-destructive/20 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {user && favoriteJokes.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5 bg-card/90 backdrop-blur-sm">
            <button
              onClick={() => void favorites.clearAllFavorites()}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-destructive/10 text-destructive font-semibold hover:bg-destructive/20 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear All Favorites
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoritesPanel;
