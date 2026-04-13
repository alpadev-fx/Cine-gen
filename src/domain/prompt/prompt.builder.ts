import { BADGE_CATEGORIES } from "../badge/badge.registry";

export function buildPrompt(prompt: string, activeBadges: string[]): string {
  const badgePrompts = activeBadges
    .map((label) => {
      for (const cat of BADGE_CATEGORIES) {
        const found = cat.badges.find((b) => b.label === label);
        if (found) return found.prompt;
      }
      return null;
    })
    .filter(Boolean)
    .join(" ");

  return badgePrompts ? `${badgePrompts} ${prompt}` : prompt;
}
