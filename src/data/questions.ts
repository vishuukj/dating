import { MatchQuestion, UserAnswer } from '../types';

export const MATCH_QUESTIONS: MatchQuestion[] = [
  {
    id: 'q-weekend',
    category: 'Lifestyle',
    prompt: 'What does your ideal Sunday morning look like?',
    options: [
      { id: 'cafe', label: 'Slow coffee, a book, and a quiet neighborhood walk' },
      { id: 'active', label: 'Early hike, run, or farmers market mission' },
      { id: 'brunch', label: 'Big noisy brunch with friends & stories' },
      { id: 'sleep', label: 'Sleeping in, pancakes, and zero alarms' },
    ],
  },
  {
    id: 'q-pace',
    category: 'Dating',
    prompt: 'On a first date, what actually excites you most?',
    options: [
      { id: 'deep-talk', label: 'Losing track of time over deep conversation' },
      { id: 'activity', label: 'Doing something playful—gallery, arcade, or walk' },
      { id: 'food', label: 'Sharing plates at a cozy hidden restaurant' },
      { id: 'spontaneous', label: 'Keeping zero plan and seeing where the night goes' },
    ],
  },
  {
    id: 'q-values',
    category: 'Values',
    prompt: 'How important is it that a partner shares your core values?',
    options: [
      { id: 'essential', label: 'Essential — alignment matters most' },
      { id: 'important', label: 'Pretty important, with room for different views' },
      { id: 'curious', label: 'I enjoy respectful debates with different thinkers' },
    ],
  },
  {
    id: 'q-travel',
    category: 'Lifestyle',
    prompt: 'How do you usually plan a week-long trip?',
    options: [
      { id: 'itinerary', label: 'Color-coded itinerary with every great meal pinned' },
      { id: 'hybrid', label: 'A few anchors booked, plenty of wandering left open' },
      { id: 'wing-it', label: 'One-way ticket energy — figure it out when we land' },
    ],
  },
  {
    id: 'q-communication',
    category: 'Dating',
    prompt: 'When something bothers you in a relationship, you prefer to:',
    options: [
      { id: 'talk-now', label: 'Talk it through right away calmly' },
      { id: 'cool-off', label: 'Take an hour to think, then talk honestly' },
      { id: 'write', label: 'Put my thoughts in a message first so I’m clear' },
    ],
  },
  {
    id: 'q-pets',
    category: 'Lifestyle',
    prompt: 'Where do you stand on dogs & cats?',
    options: [
      { id: 'both', label: 'Obsessed with both — say hi to every pet' },
      { id: 'dogs', label: 'Definitely a dog person' },
      { id: 'cats', label: 'Quietly devoted to cats' },
      { id: 'neutral', label: 'Happy to visit yours, prefer a pet-free home' },
    ],
  },
  {
    id: 'q-politics',
    category: 'Values',
    prompt: 'How often do you talk about news and social issues?',
    options: [
      { id: 'often', label: 'Frequently — I care deeply about staying engaged' },
      { id: 'sometimes', label: 'Now and then, balanced with lighter topics' },
      { id: 'rarely', label: 'Rarely — I prefer focusing on everyday life' },
    ],
  },
  {
    id: 'q-music',
    category: 'Culture',
    prompt: 'A perfect night out for music feels like:',
    options: [
      { id: 'indie', label: 'Intimate live indie or jazz venue' },
      { id: 'dance', label: 'Dancing until late with a great DJ' },
      { id: 'home', label: 'Vinyl records spinning in the living room' },
      { id: 'stadium', label: 'Singing loudly at a huge outdoor concert' },
    ],
  },
  {
    id: 'q-phones',
    category: 'Dating',
    prompt: 'Phones at the dinner table?',
    options: [
      { id: 'away', label: 'Face-down or away — let’s be present' },
      { id: 'quick', label: 'Quick photo or check is totally fine' },
      { id: 'relaxed', label: 'Doesn’t bother me at all' },
    ],
  },
  {
    id: 'q-home',
    category: 'Lifestyle',
    prompt: 'Are you more of a city-energy person or a nature-escape person?',
    options: [
      { id: 'city', label: 'City buzz with weekend nature breaks' },
      { id: 'nature', label: 'Close to greenery, quiet streets, and trails' },
      { id: 'both', label: 'Equally happy in a loud street market or mountain cabin' },
    ],
  },
  {
    id: 'q-reading',
    category: 'Culture',
    prompt: 'Do you enjoy swapping books, films, or playlists with someone you date?',
    options: [
      { id: 'yes', label: 'Yes — that’s basically my love language' },
      { id: 'nice', label: 'Nice bonus, especially movies or music' },
      { id: 'separate', label: 'Fun, though we can keep our own tastes too' },
    ],
  },
  {
    id: 'q-texting',
    category: 'Dating',
    prompt: 'What’s your ideal texting rhythm between dates?',
    options: [
      { id: 'daily', label: 'Warm little check-ins throughout the day' },
      { id: 'evening', label: 'One thoughtful catch-up at night' },
      { id: 'light', label: 'Keep it light and save stories for in person' },
    ],
  },
  {
    id: 'q-cooking',
    category: 'Culture',
    prompt: 'In the kitchen, what’s your role?',
    options: [
      { id: 'chef', label: 'I love cooking a full meal from scratch for two' },
      { id: 'sous', label: 'Professional sous-chef, DJ, and dish-washer' },
      { id: 'takeout', label: 'Let’s order from the best local spot and relax' },
    ],
  },
  {
    id: 'q-ambition',
    category: 'Values',
    prompt: 'What matters more in work and life right now?',
    options: [
      { id: 'balance', label: 'Balance, joy, and time with people I love' },
      { id: 'growth', label: 'Building something meaningful and ambitious' },
      { id: 'mix', label: 'Focused weekdays, completely unplugged weekends' },
    ],
  },
];

export const INITIAL_USER_ANSWERS: Record<string, UserAnswer> = {
  'q-weekend': {
    optionId: 'cafe',
    acceptableOptionIds: ['cafe', 'active', 'sleep'],
    importance: 10,
    note: 'Bonus points if you know a great pastry spot.',
  },
  'q-pace': {
    optionId: 'deep-talk',
    acceptableOptionIds: ['deep-talk', 'activity', 'food'],
    importance: 50,
    note: 'Nothing beats a conversation that stretches past closing time.',
  },
  'q-values': {
    optionId: 'essential',
    acceptableOptionIds: ['essential', 'important'],
    importance: 50,
  },
  'q-travel': {
    optionId: 'hybrid',
    acceptableOptionIds: ['hybrid', 'itinerary', 'wing-it'],
    importance: 10,
  },
  'q-communication': {
    optionId: 'cool-off',
    acceptableOptionIds: ['talk-now', 'cool-off'],
    importance: 50,
  },
  'q-pets': {
    optionId: 'both',
    acceptableOptionIds: ['both', 'dogs', 'cats'],
    importance: 10,
  },
  'q-music': {
    optionId: 'indie',
    acceptableOptionIds: ['indie', 'home', 'dance'],
    importance: 1,
  },
  'q-phones': {
    optionId: 'away',
    acceptableOptionIds: ['away', 'quick'],
    importance: 10,
  },
  'q-home': {
    optionId: 'city',
    acceptableOptionIds: ['city', 'both', 'nature'],
    importance: 1,
  },
  'q-reading': {
    optionId: 'yes',
    acceptableOptionIds: ['yes', 'nice'],
    importance: 10,
  },
};
