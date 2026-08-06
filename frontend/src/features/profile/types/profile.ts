export interface UserProfile {
  age?: number;
  sex?: string;
  activity_level?: string;
  goal?: string;
}

export interface UserProfileData {
  age?: number | null;
  sex?: string | null;
  activity_level?: string | null;
  goal?: string | null;
  calories_goal?: number | null;
  protein_goal?: number | null;
  carbs_goal?: number | null;
  fats_goal?: number | null;
  
}
