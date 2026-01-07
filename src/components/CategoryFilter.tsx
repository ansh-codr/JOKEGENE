import { useState } from "react";
import { Filter, X } from "lucide-react";

export type JokeCategory = "dad" | "programming" | "pun" | "dark" | "random";

interface CategoryFilterProps {
  activeCategories: JokeCategory[];
  onToggleCategory: (category: JokeCategory) => void;
}

const categories: { id: JokeCategory; label: string; emoji: string }[] = [
  { id: "dad", label: "Dad Jokes", emoji: "👨" },
  { id: "programming", label: "Programming", emoji: "💻" },
  { id: "pun", label: "Puns", emoji: "🎭" },
  { id: "dark", label: "Dark Humor", emoji: "🌑" },
  { id: "random", label: "Random", emoji: "🎲" },
];

const CategoryFilter = ({ activeCategories, onToggleCategory }: CategoryFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden flex items-center gap-2 px-4 py-3 rounded-2xl bg-muted/50 border border-white/5 text-sm font-medium transition-all duration-200 hover:bg-muted active:scale-95"
      >
        <Filter className="w-4 h-4" />
        <span>Filter ({activeCategories.length})</span>
      </button>

      {/* Category Pills Container */}
      <div 
        className={`
          ${isOpen ? 'flex' : 'hidden'} md:flex
          absolute md:relative top-14 md:top-0 left-0 right-0 md:left-auto md:right-auto
          flex-wrap gap-2 p-4 md:p-0
          glass-card md:bg-transparent md:backdrop-blur-none md:border-0
          shadow-clay-card md:shadow-none
          z-40 rounded-2xl
        `}
      >
        {/* Close button for mobile */}
        <button 
          onClick={() => setIsOpen(false)}
          className="md:hidden absolute top-2 right-2 p-2 rounded-full hover:bg-muted/50"
        >
          <X className="w-4 h-4" />
        </button>

        {categories.map((category) => {
          const isActive = activeCategories.includes(category.id);
          return (
            <button
              key={category.id}
              onClick={() => onToggleCategory(category.id)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-semibold
                transition-all duration-300 ease-out
                ${isActive 
                  ? `badge-${category.id} shadow-clay-button scale-105` 
                  : 'bg-muted/30 border-white/5 text-muted-foreground hover:bg-muted/50 hover:border-white/10'
                }
                hover:-translate-y-0.5 active:scale-95
              `}
            >
              <span>{category.emoji}</span>
              <span>{category.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryFilter;
