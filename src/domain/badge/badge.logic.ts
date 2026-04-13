import type { Badge, BadgeCategory } from "./badge.model";

export function toggleBadgeInList(
  activeBadges: string[],
  badge: Badge,
  category: BadgeCategory
): string[] {
  const has = activeBadges.includes(badge.label);

  if (has) {
    return activeBadges.filter((b) => b !== badge.label);
  }

  if (category.exclusive) {
    const otherLabels = category.badges.map((b) => b.label);
    return [...activeBadges.filter((b) => !otherLabels.includes(b)), badge.label];
  }

  return [...activeBadges, badge.label];
}
