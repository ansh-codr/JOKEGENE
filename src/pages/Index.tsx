import { useState } from "react";
import { PlusCircle, Heart } from "lucide-react";
import BackgroundBlobs from "@/components/BackgroundBlobs";
import Header from "@/components/Header";
import CategoryFilter, { JokeCategory } from "@/components/CategoryFilter";
import JokeCard from "@/components/JokeCard";
import JokeOfTheDay from "@/components/JokeOfTheDay";
import SubmitJokeModal from "@/components/SubmitJokeModal";
import FavoritesPanel from "@/components/FavoritesPanel";
import Leaderboard from "@/components/Leaderboard";
import Footer from "@/components/Footer";

const Index = () => {
  const [activeCategories, setActiveCategories] = useState<JokeCategory[]>([]);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isFavoritesPanelOpen, setIsFavoritesPanelOpen] = useState(false);

  const toggleCategory = (category: JokeCategory) => {
    setActiveCategories(prev => 
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  return (
    <div className="min-h-screen relative">
      {/* Background */}
      <BackgroundBlobs />

      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 sm:py-12">
        {/* Hero Section */}
        <section className="text-center mb-12 sm:mb-16">
          <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-foreground mb-4 leading-tight">
            Get Your Daily Dose of{" "}
            <span className="text-gradient-neon">Laughter</span>
          </h2>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Over 10,000 jokes to brighten your day. From groan-worthy dad jokes to clever programming puns.
          </p>
          
          {/* Quick Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setIsSubmitModalOpen(true)}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-secondary/20 border border-secondary/30 text-secondary font-semibold transition-all duration-300 hover:bg-secondary/30 hover:-translate-y-1 shadow-clay-glow-blue active:scale-95"
            >
              <PlusCircle className="w-5 h-5" />
              Submit a Joke
            </button>
            <button
              onClick={() => setIsFavoritesPanelOpen(true)}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-accent/20 border border-accent/30 text-accent font-semibold transition-all duration-300 hover:bg-accent/30 hover:-translate-y-1 shadow-clay-glow-pink active:scale-95"
            >
              <Heart className="w-5 h-5" />
              My Favorites
            </button>
          </div>
        </section>

        {/* Joke of the Day */}
        <section className="max-w-3xl mx-auto mb-12">
          <JokeOfTheDay />
        </section>

        {/* Filters */}
        <section className="flex flex-wrap items-center justify-center gap-4 mb-10">
          <span className="text-sm font-medium text-muted-foreground mr-2">Filter by:</span>
          <CategoryFilter 
            activeCategories={activeCategories} 
            onToggleCategory={toggleCategory} 
          />
        </section>

        {/* Joke Card & Leaderboard Grid */}
        <section className="grid lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <div className="lg:col-span-2">
            <JokeCard activeCategories={activeCategories} />
          </div>
          <div className="lg:col-span-1">
            <Leaderboard />
          </div>
        </section>

        {/* Stats Section */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-16 sm:mt-20">
          {[
            { value: "10K+", label: "Jokes", emoji: "😂" },
            { value: "5", label: "Categories", emoji: "📁" },
            { value: "100K+", label: "Laughs", emoji: "🤣" },
            { value: "∞", label: "Fun", emoji: "✨" },
          ].map((stat, index) => (
            <div 
              key={index}
              className="glass-card shadow-clay-card p-6 text-center group hover:-translate-y-2 hover:shadow-clay-card-hover transition-all duration-300"
            >
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                {stat.emoji}
              </div>
              <div className="font-display font-black text-3xl sm:text-4xl text-gradient-neon mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals */}
      <SubmitJokeModal 
        isOpen={isSubmitModalOpen} 
        onClose={() => setIsSubmitModalOpen(false)} 
      />
      <FavoritesPanel 
        isOpen={isFavoritesPanelOpen} 
        onClose={() => setIsFavoritesPanelOpen(false)} 
      />
    </div>
  );
};

export default Index;
