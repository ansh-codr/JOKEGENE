import { useState } from "react";
import { X, Send, Sparkles } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { JokeCategory } from "./CategoryFilter";

interface SubmitJokeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const categories: { id: JokeCategory; label: string; emoji: string }[] = [
  { id: "dad", label: "Dad Joke", emoji: "👨" },
  { id: "programming", label: "Programming", emoji: "💻" },
  { id: "pun", label: "Pun", emoji: "🎭" },
  { id: "dark", label: "Dark Humor", emoji: "🌑" },
  { id: "random", label: "Random", emoji: "🎲" },
];

const SubmitJokeModal = ({ isOpen, onClose }: SubmitJokeModalProps) => {
  const [setup, setSetup] = useState("");
  const [punchline, setPunchline] = useState("");
  const [category, setCategory] = useState<JokeCategory>("random");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!setup.trim() || !punchline.trim()) {
      toast({ 
        description: "Please fill in both the setup and punchline!", 
        variant: "destructive" 
      });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate submission
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({ 
      description: "Thanks for the laughs! Your joke has been submitted! 🎉" 
    });
    
    setSetup("");
    setPunchline("");
    setCategory("random");
    setIsSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-lg glass-card shadow-clay-card-hover p-6 sm:p-8 animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-secondary to-primary flex items-center justify-center shadow-clay-button">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-display font-black text-2xl text-foreground">
              Submit Your Joke
            </h2>
            <p className="text-sm text-muted-foreground">
              Share the laughter with everyone!
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Setup */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Setup (the question/intro)
            </label>
            <input
              type="text"
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
              placeholder="Why did the chicken cross the road?"
              className="w-full h-14 px-5 rounded-2xl bg-muted/50 border-0 text-foreground placeholder:text-muted-foreground shadow-clay-pressed focus:bg-card focus:ring-4 focus:ring-primary/20 transition-all duration-200"
              maxLength={200}
            />
          </div>

          {/* Punchline */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Punchline (the funny part!)
            </label>
            <input
              type="text"
              value={punchline}
              onChange={(e) => setPunchline(e.target.value)}
              placeholder="To get to the other side!"
              className="w-full h-14 px-5 rounded-2xl bg-muted/50 border-0 text-foreground placeholder:text-muted-foreground shadow-clay-pressed focus:bg-card focus:ring-4 focus:ring-primary/20 transition-all duration-200"
              maxLength={200}
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                    category === cat.id
                      ? `badge-${cat.id} scale-105`
                      : 'bg-muted/30 border-white/5 text-muted-foreground hover:bg-muted/50'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-3 h-14 rounded-2xl bg-gradient-to-br from-primary/90 to-primary text-primary-foreground font-display font-bold text-lg shadow-clay-button transition-all duration-300 hover:shadow-clay-button-hover hover:-translate-y-1 active:scale-[0.92] active:shadow-clay-pressed disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>Submit Joke</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SubmitJokeModal;
