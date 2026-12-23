import { supabase } from './supabase';
import {
  ChatMessage,
  DatingProfile,
  ImportanceLevel,
  ProfileAnswersMap,
  ProfilePrompt,
  RelationshipIntent,
  UserAnswer,
  UserOwnProfile,
} from '../types';

export interface DbProfileRow {
  id: string;
  name: string;
  age: number;
  pronouns: string;
  location: string;
  job: string;
  company: string;
  education: string;
  height: string;
  intent: RelationshipIntent;
  bio: string;
  interests: string[];
  prompts: ProfilePrompt[];
  photos: string[];
  verified: boolean;
  online: boolean;
  last_active_at: string;
}

export interface DbAnswerRow {
  user_id: string;
  question_id: string;
  option_id: string;
  acceptable_option_ids: string[];
  importance: ImportanceLevel;
  note: string | null;
}

export interface DbSwipeRow {
  id: string;
  actor_id: string;
  target_id: string;
  action: 'like' | 'pass';
  intro_text: string | null;
  created_at: string;
}

export interface DbMatchRow {
  id: string;
  user_a: string;
  user_b: string;
  created_at: string;
}

export interface DbMessageRow {
  id: string;
  match_id: string;
  sender_id: string;
  text: string;
  is_intro: boolean;
  created_at: string;
}

export interface LiveWorkspaceData {
  myProfile: UserOwnProfile;
  myPhotos: string[];
  myAnswers: Record<string, UserAnswer>;
  otherProfiles: DatingProfile[];
  likedIds: Set<string>;
  passedIds: Set<string>;
  matchedIds: Set<string>;
  matchIdByUserId: Record<string, string>;
  sentIntros: Record<string, string>;
  conversations: Record<string, ChatMessage[]>;
}

const FALLBACK_AVATAR =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0500BE"/><stop offset="100%" stop-color="#FF2E7A"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><circle cx="200" cy="185" r="72" fill="rgba(255,255,255,0.28)"/><path d="M84 430c16-88 74-126 116-126s100 38 116 126" fill="rgba(255,255,255,0.28)"/></svg>`
  );

function formatLastActive(iso: string, online: boolean): string {
  if (online) return 'Active now';
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `Active ${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `Active ${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `Active ${diffDays}d ago`;
}

export function formatMessageTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function rowToDatingProfile(
  row: DbProfileRow,
  answers: ProfileAnswersMap,
  likedMe: boolean,
  introFromThem?: string
): DatingProfile {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    pronouns: row.pronouns || 'they/them',
    location: row.location || 'Nearby',
    distanceKm: 5,
    job: row.job || 'Member',
    company: row.company || '',
    education: row.education || '',
    height: row.height || '',
    intent: row.intent,
    online: row.online,
    lastActive: formatLastActive(row.last_active_at, row.online),
    verified: row.verified,
    likedMe,
    superLikedMe: Boolean(introFromThem),
    introFromThem,
    photos: row.photos && row.photos.length > 0 ? row.photos : [FALLBACK_AVATAR],
    accentTint: '#EEF0FF',
    bio: row.bio || '',
    interests: row.interests || [],
    prompts: Array.isArray(row.prompts) ? row.prompts : [],
    details: {
      drinks: '—',
      smokes: '—',
      pets: '—',
      zodiac: '—',
      languages: [],
    },
    answers,
    replyPool: [],
  };
}

export async function fetchWorkspaceData(userId: string): Promise<LiveWorkspaceData> {
  if (!supabase) throw new Error('Supabase client is not configured.');

  const [profilesRes, answersRes, swipesRes, matchesRes] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('user_answers').select('*'),
    supabase.from('swipes').select('*'),
    supabase
      .from('matches')
      .select('*')
      .or(`user_a.eq.${userId},user_b.eq.${userId}`),
  ]);

  if (profilesRes.error) throw profilesRes.error;
  if (answersRes.error) throw answersRes.error;
  if (swipesRes.error) throw swipesRes.error;
  if (matchesRes.error) throw matchesRes.error;

  const profileRows = (profilesRes.data ?? []) as DbProfileRow[];
  const answerRows = (answersRes.data ?? []) as DbAnswerRow[];
  const swipeRows = (swipesRes.data ?? []) as DbSwipeRow[];
  const matchRows = (matchesRes.data ?? []) as DbMatchRow[];

  // Group answers by user
  const answersByUser: Record<string, ProfileAnswersMap> = {};
  for (const ans of answerRows) {
    if (!answersByUser[ans.user_id]) answersByUser[ans.user_id] = {};
    answersByUser[ans.user_id][ans.question_id] = {
      optionId: ans.option_id,
      acceptableOptionIds: ans.acceptable_option_ids ?? [],
      importance: ans.importance,
      note: ans.note ?? undefined,
    };
  }

  // Build swipe sets
  const likedIds = new Set<string>();
  const passedIds = new Set<string>();
  const likedMeMap: Record<string, string | undefined> = {};
  const sentIntros: Record<string, string> = {};

  for (const s of swipeRows) {
    if (s.actor_id === userId) {
      if (s.action === 'like') likedIds.add(s.target_id);
      if (s.action === 'pass') passedIds.add(s.target_id);
      if (s.intro_text) sentIntros[s.target_id] = s.intro_text;
    } else if (s.target_id === userId && s.action === 'like') {
      likedMeMap[s.actor_id] = s.intro_text ?? undefined;
    }
  }

  // Matches mapping
  const matchedIds = new Set<string>();
  const matchIdByUserId: Record<string, string> = {};
  const userIdByMatchId: Record<string, string> = {};

  for (const m of matchRows) {
    const otherId = m.user_a === userId ? m.user_b : m.user_a;
    matchedIds.add(otherId);
    matchIdByUserId[otherId] = m.id;
    userIdByMatchId[m.id] = otherId;
  }

  // Fetch messages for all matches
  const conversations: Record<string, ChatMessage[]> = {};
  const matchIds = matchRows.map((m) => m.id);
  if (matchIds.length > 0) {
    const msgsRes = await supabase
      .from('messages')
      .select('*')
      .in('match_id', matchIds)
      .order('created_at', { ascending: true });
    if (msgsRes.error) throw msgsRes.error;
    for (const msg of (msgsRes.data ?? []) as DbMessageRow[]) {
      const otherId = userIdByMatchId[msg.match_id];
      if (!otherId) continue;
      if (!conversations[otherId]) conversations[otherId] = [];
      conversations[otherId].push({
        id: msg.id,
        sender: msg.sender_id === userId ? 'me' : 'them',
        text: msg.text,
        timestamp: formatMessageTime(msg.created_at),
        isIntro: msg.is_intro,
      });
    }
  }

  const meRow = profileRows.find((r) => r.id === userId);
  const myProfile: UserOwnProfile = meRow
    ? {
        name: meRow.name,
        age: meRow.age,
        pronouns: meRow.pronouns || 'they/them',
        location: meRow.location || '',
        job: meRow.job || '',
        intent: meRow.intent,
        bio: meRow.bio || '',
        interests: meRow.interests || [],
        prompts: Array.isArray(meRow.prompts) ? meRow.prompts : [],
        ageRange: [21, 40],
        maxDistanceKm: 50,
      }
    : {
        name: 'Member',
        age: 25,
        pronouns: 'they/them',
        location: '',
        job: '',
        intent: 'Long-term relationship',
        bio: '',
        interests: [],
        prompts: [],
        ageRange: [21, 40],
        maxDistanceKm: 50,
      };

  const otherProfiles = profileRows
    .filter((r) => r.id !== userId)
    .map((r) =>
      rowToDatingProfile(
        r,
        answersByUser[r.id] ?? {},
        r.id in likedMeMap,
        likedMeMap[r.id]
      )
    );

  return {
    myProfile,
    myPhotos: meRow?.photos ?? [],
    myAnswers: (answersByUser[userId] ?? {}) as Record<string, UserAnswer>,
    otherProfiles,
    likedIds,
    passedIds,
    matchedIds,
    matchIdByUserId,
    sentIntros,
    conversations,
  };
}

export async function updateMyProfileInDb(
  userId: string,
  profile: UserOwnProfile,
  photos?: string[]
): Promise<void> {
  if (!supabase) return;
  const payload: Record<string, unknown> = {
    name: profile.name,
    age: profile.age,
    pronouns: profile.pronouns,
    location: profile.location,
    job: profile.job,
    intent: profile.intent,
    bio: profile.bio,
    interests: profile.interests,
    prompts: profile.prompts,
    online: true,
    last_active_at: new Date().toISOString(),
  };
  if (photos) payload.photos = photos;

  const { error } = await supabase.from('profiles').update(payload).eq('id', userId);
  if (error) throw error;
}

export async function uploadAvatarPhoto(userId: string, file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${userId}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true, contentType: file.type });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
  return data.publicUrl;
}

export async function upsertMyAnswer(
  userId: string,
  questionId: string,
  answer: UserAnswer
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('user_answers').upsert(
    {
      user_id: userId,
      question_id: questionId,
      option_id: answer.optionId,
      acceptable_option_ids: answer.acceptableOptionIds,
      importance: answer.importance,
      note: answer.note ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,question_id' }
  );
  if (error) throw error;
}

export async function recordSwipe(
  actorId: string,
  targetId: string,
  action: 'like' | 'pass',
  introText?: string
): Promise<{ matched: boolean; matchId: string | null }> {
  if (!supabase) return { matched: false, matchId: null };

  const { error } = await supabase.from('swipes').upsert(
    {
      actor_id: actorId,
      target_id: targetId,
      action,
      intro_text: introText ?? null,
    },
    { onConflict: 'actor_id,target_id' }
  );
  if (error) throw error;

  if (action !== 'like') return { matched: false, matchId: null };

  const low = actorId < targetId ? actorId : targetId;
  const high = actorId < targetId ? targetId : actorId;

  const { data: matchRow } = await supabase
    .from('matches')
    .select('id')
    .eq('user_a', low)
    .eq('user_b', high)
    .maybeSingle();

  return {
    matched: Boolean(matchRow?.id),
    matchId: matchRow?.id ?? null,
  };
}

export async function deleteSwipe(actorId: string, targetId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('swipes')
    .delete()
    .eq('actor_id', actorId)
    .eq('target_id', targetId);
  if (error) throw error;
}

export async function sendMessageToMatch(
  matchId: string,
  senderId: string,
  text: string,
  isIntro = false
): Promise<DbMessageRow> {
  if (!supabase) throw new Error('Supabase client is not configured.');
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: senderId,
      text,
      is_intro: isIntro,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as DbMessageRow;
}

export async function blockUserInDb(blockerId: string, blockedId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('blocks')
    .upsert({ blocker_id: blockerId, blocked_id: blockedId }, { onConflict: 'blocker_id,blocked_id' });
  if (error) throw error;
}

export async function reportUserInDb(
  reporterId: string,
  reportedId: string,
  reason: string
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('reports').insert({
    reporter_id: reporterId,
    reported_id: reportedId,
    reason,
  });
  if (error) throw error;
}
