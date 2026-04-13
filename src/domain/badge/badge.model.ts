export interface Badge {
  label: string;
  prompt: string;
}

export interface BadgeCategory {
  name: string;
  exclusive: boolean;
  badges: Badge[];
}
