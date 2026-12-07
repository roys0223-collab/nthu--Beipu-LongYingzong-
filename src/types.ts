import { CoasterThemeId } from './data/coasterPhrases';
import { FortuneSlip, PrayerTopicId } from './data/fortuneSlips';
import { CharacterId, StationId } from './data/gameContent';

export type ParticipationMode = 'full' | 'free' | null;

export interface CollectedFortune {
  slip: FortuneSlip;
  topicId: PrayerTopicId;
  topicLabel: string;
  collectedAt: string;
}

export interface CustomCoasterState {
  phraseId: string;
  themeId: CoasterThemeId;
  customName: string;
  confirmed: boolean;
}

export interface RegistrationRecord {
  registrationCode: string;
  mode: 'full' | 'free';
  dateLabel: string;
  sessionSlot: 'morning' | 'afternoon' | 'flexible';
  sessionLabel: string;
  participants: number;
  name: string;
  phone: string;
  email: string;
  interests: string[];
  notes: string;
  submittedAt: string;
}

export interface GameProgressState {
  currentPage: number; // 1 to 8
  selectedMode: ParticipationMode;
  completedStations: StationId[];
  characterResult: CharacterId | null;
  collectedFortune: CollectedFortune | null;
  customCoaster: CustomCoasterState;
  votedRiceCakeId: string | null;
  photoCaptured: boolean;
  rewardUnlocked: boolean;
  registration: RegistrationRecord | null;
}
