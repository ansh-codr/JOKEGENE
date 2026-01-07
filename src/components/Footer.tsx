import { Heart, Github, Twitter } from "lucide-react";

const Footer = () => {
  return (
    <footer className="relative mt-16 pb-8">
      <div className="container mx-auto px-4">
        {/* Disclaimer Card */}
        <div className="glass-card shadow-clay-card p-6 sm:p-8 mb-8 text-center">
          <p className="font-display font-bold text-lg sm:text-xl text-foreground mb-2">
            ⚠️ Warning: Side Effects May Include
          </p>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
            Uncontrollable laughter, eye-rolling, groaning, and the sudden urge to share these jokes with everyone you know. Use responsibly.
          </p>
        </div>

        {/* Footer Content */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo & Copyright */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center">
              <span className="text-xl">😂</span>
            </div>
            <div>
              <p className="font-display font-bold text-foreground">JokeBox</p>
              <p className="text-xs text-muted-foreground">
                © 2024 All rights reserved
              </p>
            </div>
          </div>

          {/* Made with love */}
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            Made with 
            <Heart className="w-4 h-4 text-rose-400 fill-current animate-bounce-soft" /> 
            and bad puns
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-3">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-all hover:-translate-y-1"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-muted-foreground hover:bg-[#1DA1F2]/20 hover:text-[#1DA1F2] transition-all hover:-translate-y-1"
            >
              <Twitter className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
