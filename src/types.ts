export type AppRoute = 'landing' | 'discover' | 'matches' | 'likes' | 'messages' | 'questions' | 'profile';

export type QuestionCategory = 'Lifestyle' | 'Values' | 'Dating' | 'Culture';

export type ImportanceLevel = 0 | 1 | 10 | 50; // Irrelevant, A little, Somewhat, Very

export interface QuestionOption {
  id: string;
  label: string;
}

export interface MatchQuestion {
  id: string;
  category: QuestionCategory;
  prompt: string;
  options: QuestionOption[];
}

export interface UserAnswer {
  optionId: string;
  acceptableOptionIds: string[];
  importance: ImportanceLevel;
  note?: string;
}

export type RelationshipIntent =
  | 'Long-term relationship'
  | 'Short-term dating'
  | 'New friends'
  | 'Figuring it out';

export interface ProfilePrompt {
  question: string;
  answer: string;
}

export interface ProfileAnswersMap {
  [questionId: string]: {
    optionId: string;
    acceptableOptionIds: string[];
    importance: ImportanceLevel;
    note?: string;
  };
}

export interface DatingProfile {
  id: string;
  name: string;
  age: number;
  pronouns: string;
  location: string;
  distanceKm: number;
  job: string;
  company: string;
  education: string;
  height: string;
  intent: RelationshipIntent;
  online: boolean;
  lastActive: string;
  verified: boolean;
  likedMe: boolean;
  superLikedMe?: boolean;
  introFromThem?: string;
  photos: string[];
  accentTint: string;
  bio: string;
  interests: string[];
  prompts: ProfilePrompt[];
  details: {
    drinks: string;
    smokes: string;
    pets: string;
    zodiac: string;
    languages: string[];
  };
  answers: ProfileAnswersMap;
  replyPool: string[];
}

export interface MatchBreakdownItem {
  question: MatchQuestion;
  myOptionLabel: string;
  theirOptionLabel: string;
  theirNote?: string;
  myNote?: string;
  status: 'aligned' | 'mixed' | 'clash';
  myAcceptable: boolean;
  theirAcceptable: boolean;
  importanceLabel: string;
}

export interface MatchScore {
  percent: number;
  agreeCount: number;
  clashCount: number;
  sharedCount: number;
  enemyPercent: number;
  breakdown: MatchBreakdownItem[];
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
  isIntro?: boolean;
}

export interface UserOwnProfile {
  name: string;
  age: number;
  pronouns: string;
  location: string;
  job: string;
  intent: RelationshipIntent;
  bio: string;
  interests: string[];
  prompts: ProfilePrompt[];
  ageRange: [number, number];
  maxDistanceKm: number;
}
