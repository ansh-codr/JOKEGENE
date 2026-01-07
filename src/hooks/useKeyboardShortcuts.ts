import { useEffect, useCallback } from "react";

interface KeyboardShortcutsOptions {
  onNewJoke: () => void;
  onRevealPunchline: () => void;
  onToggleFavorite: () => void;
  onVoteUp: () => void;
  onVoteDown: () => void;
  enabled?: boolean;
}

export const useKeyboardShortcuts = ({
  onNewJoke,
  onRevealPunchline,
  onToggleFavorite,
  onVoteUp,
  onVoteDown,
  enabled = true,
}: KeyboardShortcutsOptions) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;
      
      // Ignore if user is typing in an input/textarea
      const target = event.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      switch (event.code) {
        case "Space":
          event.preventDefault();
          onNewJoke();
          break;
        case "Enter":
          event.preventDefault();
          onRevealPunchline();
          break;
        case "KeyF":
          event.preventDefault();
          onToggleFavorite();
          break;
        case "ArrowUp":
          event.preventDefault();
          onVoteUp();
          break;
        case "ArrowDown":
          event.preventDefault();
          onVoteDown();
          break;
      }
    },
    [enabled, onNewJoke, onRevealPunchline, onToggleFavorite, onVoteUp, onVoteDown]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
};
