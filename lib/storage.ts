import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  DIARY_ENTRIES: 'viraasat_diary',
  FAMILY_MEMBERS: 'viraasat_family',
  WISDOM_ENTRIES: 'viraasat_wisdom',
  LIFE_EVENTS: 'viraasat_events',
};

export interface DiaryEntry {
  id: string;
  title: string;
  content: string;
  mood: 'happy' | 'grateful' | 'reflective' | 'celebratory' | 'challenging';
  category: 'moment' | 'milestone' | 'celebration' | 'reflection';
  date: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  birthYear?: string;
  birthPlace?: string;
  occupation?: string;
  story?: string;
  isAlive: boolean;
  generation: number;
  parentId?: string;
  imageUri?: string;
  createdAt: string;
}

export interface WisdomEntry {
  id: string;
  title: string;
  content: string;
  author: string;
  category: 'life-lesson' | 'tradition' | 'career' | 'innovation' | 'values' | 'story';
  era?: string;
  createdAt: string;
}

export interface LifeEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  category: 'wedding' | 'birthday' | 'festival' | 'travel' | 'achievement' | 'other';
  location?: string;
  imageUri?: string;
  createdAt: string;
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

async function getItems<T>(key: string): Promise<T[]> {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

async function setItems<T>(key: string, items: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(items));
}

export const DiaryStorage = {
  getAll: () => getItems<DiaryEntry>(KEYS.DIARY_ENTRIES),
  add: async (entry: Omit<DiaryEntry, 'id' | 'createdAt'>): Promise<DiaryEntry> => {
    const items = await getItems<DiaryEntry>(KEYS.DIARY_ENTRIES);
    const newEntry: DiaryEntry = { ...entry, id: generateId(), createdAt: new Date().toISOString() };
    items.unshift(newEntry);
    await setItems(KEYS.DIARY_ENTRIES, items);
    return newEntry;
  },
  delete: async (id: string): Promise<void> => {
    const items = await getItems<DiaryEntry>(KEYS.DIARY_ENTRIES);
    await setItems(KEYS.DIARY_ENTRIES, items.filter(i => i.id !== id));
  },
};

export const FamilyStorage = {
  getAll: () => getItems<FamilyMember>(KEYS.FAMILY_MEMBERS),
  add: async (member: Omit<FamilyMember, 'id' | 'createdAt'>): Promise<FamilyMember> => {
    const items = await getItems<FamilyMember>(KEYS.FAMILY_MEMBERS);
    const newMember: FamilyMember = { ...member, id: generateId(), createdAt: new Date().toISOString() };
    items.push(newMember);
    await setItems(KEYS.FAMILY_MEMBERS, items);
    return newMember;
  },
  delete: async (id: string): Promise<void> => {
    const items = await getItems<FamilyMember>(KEYS.FAMILY_MEMBERS);
    await setItems(KEYS.FAMILY_MEMBERS, items.filter(i => i.id !== id));
  },
};

export const WisdomStorage = {
  getAll: () => getItems<WisdomEntry>(KEYS.WISDOM_ENTRIES),
  add: async (entry: Omit<WisdomEntry, 'id' | 'createdAt'>): Promise<WisdomEntry> => {
    const items = await getItems<WisdomEntry>(KEYS.WISDOM_ENTRIES);
    const newEntry: WisdomEntry = { ...entry, id: generateId(), createdAt: new Date().toISOString() };
    items.unshift(newEntry);
    await setItems(KEYS.WISDOM_ENTRIES, items);
    return newEntry;
  },
  delete: async (id: string): Promise<void> => {
    const items = await getItems<WisdomEntry>(KEYS.WISDOM_ENTRIES);
    await setItems(KEYS.WISDOM_ENTRIES, items.filter(i => i.id !== id));
  },
};

export const EventStorage = {
  getAll: () => getItems<LifeEvent>(KEYS.LIFE_EVENTS),
  add: async (event: Omit<LifeEvent, 'id' | 'createdAt'>): Promise<LifeEvent> => {
    const items = await getItems<LifeEvent>(KEYS.LIFE_EVENTS);
    const newEvent: LifeEvent = { ...event, id: generateId(), createdAt: new Date().toISOString() };
    items.unshift(newEvent);
    await setItems(KEYS.LIFE_EVENTS, items);
    return newEvent;
  },
  delete: async (id: string): Promise<void> => {
    const items = await getItems<LifeEvent>(KEYS.LIFE_EVENTS);
    await setItems(KEYS.LIFE_EVENTS, items.filter(i => i.id !== id));
  },
};
