import { useSyncExternalStore } from "react";

/**
 * CleanCity shared app store.
 *
 * A small, dependency-free state container that persists to localStorage and
 * is shared across every page (Report, Collect, Dashboard, Rewards, Settings)
 * so actions taken on one screen are reflected everywhere else.
 */

export type WasteType =
  | "plastic"
  | "organic"
  | "electronic"
  | "metal"
  | "glass"
  | "hazardous"
  | "construction"
  | "mixed"
  | "other";

export type Severity = "low" | "medium" | "high" | "critical";

export interface WasteReport {
  id: string;
  location: string;
  type: string;
  severity: Severity;
  description: string;
  estimatedWeightKg: number;
  collectorTokens: number;
  hasPhoto: boolean;
  createdAt: number;
  status: "pending" | "collected";
  source: "seed" | "user";
}

export interface CollectionRecord {
  id: string;
  reportId: string;
  location: string;
  type: string;
  weightKg: number;
  tokensEarned: number;
  completedAt: number;
}

export interface Redemption {
  id: string;
  rewardId: number;
  name: string;
  cost: number;
  redeemedAt: number;
}

export interface ActivityItem {
  id: string;
  type: "report" | "collect" | "redeem" | "achievement" | "checkin";
  title: string;
  description: string;
  tokens: number;
  timestamp: number;
}

export interface ProfileData {
  name: string;
  email: string;
  phone: string;
  bio: string;
  location: string;
  joinDate: string;
}

export interface NotificationPrefs {
  emailReports: boolean;
  pushNotifications: boolean;
  weeklyUpdates: boolean;
  communityEvents: boolean;
  rewardAlerts: boolean;
}

export interface PrivacyPrefs {
  profileVisibility: "public" | "friends" | "private";
  showLocation: boolean;
  showStats: boolean;
  dataSharing: boolean;
}

export interface AppState {
  tokens: number;
  reports: WasteReport[];
  collections: CollectionRecord[];
  redemptions: Redemption[];
  activity: ActivityItem[];
  streakDays: number;
  lastCheckIn: number | null;
  profile: ProfileData;
  notifications: NotificationPrefs;
  privacy: PrivacyPrefs;
}

const STORAGE_KEY = "cleancity:v1";

function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const HOUR = 1000 * 60 * 60;
const DAY = HOUR * 24;

function seedState(): AppState {
  const now = Date.now();
  const seedReports: WasteReport[] = [
    {
      id: uid(),
      location: "Central Park, Near Fountain",
      type: "plastic",
      severity: "medium",
      description: "Multiple plastic bottles and containers scattered around the fountain area.",
      estimatedWeightKg: 6.5,
      collectorTokens: 25,
      hasPhoto: true,
      createdAt: now - HOUR * 2,
      status: "pending",
      source: "seed",
    },
    {
      id: uid(),
      location: "Main Street Bus Stop",
      type: "mixed",
      severity: "high",
      description: "Large pile of mixed waste including food containers and packaging.",
      estimatedWeightKg: 12,
      collectorTokens: 40,
      hasPhoto: true,
      createdAt: now - HOUR * 4,
      status: "pending",
      source: "seed",
    },
    {
      id: uid(),
      location: "River Park Trail",
      type: "organic",
      severity: "low",
      description: "Organic waste and food scraps left by picnic area.",
      estimatedWeightKg: 2.5,
      collectorTokens: 15,
      hasPhoto: false,
      createdAt: now - DAY,
      status: "pending",
      source: "seed",
    },
    {
      id: uid(),
      location: "Shopping Center Parking",
      type: "electronic",
      severity: "critical",
      description: "Old electronics and batteries improperly disposed.",
      estimatedWeightKg: 10,
      collectorTokens: 60,
      hasPhoto: true,
      createdAt: now - HOUR * 6,
      status: "pending",
      source: "seed",
    },
    {
      id: uid(),
      location: "School Playground",
      type: "plastic",
      severity: "medium",
      description: "Plastic waste from lunch packaging around playground equipment.",
      estimatedWeightKg: 5,
      collectorTokens: 20,
      hasPhoto: false,
      createdAt: now - HOUR * 3,
      status: "pending",
      source: "seed",
    },
  ];

  const seedCollections: CollectionRecord[] = [
    {
      id: uid(),
      reportId: "seed-1",
      location: "Central Park",
      type: "plastic",
      weightKg: 5,
      tokensEarned: 25,
      completedAt: now - HOUR * 2,
    },
  ];

  const seedActivity: ActivityItem[] = [
    {
      id: uid(),
      type: "collect",
      title: "Waste Collected",
      description: "Collected 5kg of plastic waste from Central Park",
      tokens: 25,
      timestamp: now - HOUR * 2,
    },
    {
      id: uid(),
      type: "report",
      title: "Waste Reported",
      description: "Reported illegal dumping on Main Street",
      tokens: 10,
      timestamp: now - DAY,
    },
    {
      id: uid(),
      type: "achievement",
      title: 'Achievement Unlocked: "Eco Warrior"',
      description: "Earned the Eco Warrior badge for 10 reports",
      tokens: 0,
      timestamp: now - DAY * 3,
    },
  ];

  return {
    tokens: 450,
    reports: seedReports,
    collections: seedCollections,
    redemptions: [],
    activity: seedActivity,
    streakDays: 15,
    lastCheckIn: now - DAY,
    profile: {
      name: "Alex Johnson",
      email: "alex.johnson@email.com",
      phone: "+1 (555) 123-4567",
      bio: "Passionate about environmental conservation and community engagement.",
      location: "San Francisco, CA",
      joinDate: "January 2024",
    },
    notifications: {
      emailReports: true,
      pushNotifications: true,
      weeklyUpdates: false,
      communityEvents: true,
      rewardAlerts: true,
    },
    privacy: {
      profileVisibility: "public",
      showLocation: true,
      showStats: true,
      dataSharing: false,
    },
  };
}

function loadState(): AppState {
  if (typeof window === "undefined") return seedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    // Merge with seed defaults so new fields introduced later don't break old saves.
    const seed = seedState();
    return {
      ...seed,
      ...parsed,
      profile: { ...seed.profile, ...parsed.profile },
      notifications: { ...seed.notifications, ...parsed.notifications },
      privacy: { ...seed.privacy, ...parsed.privacy },
    };
  } catch {
    return seedState();
  }
}

let state: AppState = loadState();
const listeners = new Set<() => void>();

function persist() {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage may be unavailable (e.g. private browsing quota) — fail silently.
    }
  }
  listeners.forEach((listener) => listener());
}

function setState(updater: (prev: AppState) => AppState) {
  state = updater(state);
  persist();
}

export function getState(): AppState {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}

function logActivity(item: Omit<ActivityItem, "id" | "timestamp">) {
  const entry: ActivityItem = { ...item, id: uid(), timestamp: Date.now() };
  state = { ...state, activity: [entry, ...state.activity].slice(0, 50) };
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export interface SubmitReportInput {
  location: string;
  type: string;
  severity: Severity;
  description: string;
  hasPhoto: boolean;
}

const SEVERITY_WEIGHT: Record<Severity, number> = {
  low: 3,
  medium: 6,
  high: 11,
  critical: 16,
};

const SEVERITY_TOKENS: Record<Severity, number> = {
  low: 15,
  medium: 25,
  high: 40,
  critical: 60,
};

export function submitReport(input: SubmitReportInput): { report: WasteReport; tokensEarned: number } {
  const reporterTokens = 10 + (input.hasPhoto ? 5 : 0);
  const report: WasteReport = {
    id: uid(),
    location: input.location,
    type: input.type,
    severity: input.severity,
    description: input.description,
    estimatedWeightKg: SEVERITY_WEIGHT[input.severity],
    collectorTokens: SEVERITY_TOKENS[input.severity],
    hasPhoto: input.hasPhoto,
    createdAt: Date.now(),
    status: "pending",
    source: "user",
  };

  setState((prev) => {
    state = {
      ...prev,
      tokens: prev.tokens + reporterTokens,
      reports: [report, ...prev.reports],
    };
    logActivity({
      type: "report",
      title: "Waste Reported",
      description: `Reported ${describeType(input.type)} at ${input.location}`,
      tokens: reporterTokens,
    });
    return state;
  });

  return { report, tokensEarned: reporterTokens };
}

export function completeCollection(reportId: string): CollectionRecord | null {
  const report = state.reports.find((r) => r.id === reportId);
  if (!report || report.status === "collected") return null;

  const record: CollectionRecord = {
    id: uid(),
    reportId: report.id,
    location: report.location,
    type: report.type,
    weightKg: report.estimatedWeightKg,
    tokensEarned: report.collectorTokens,
    completedAt: Date.now(),
  };

  setState((prev) => {
    state = {
      ...prev,
      tokens: prev.tokens + report.collectorTokens,
      reports: prev.reports.map((r) => (r.id === reportId ? { ...r, status: "collected" } : r)),
      collections: [record, ...prev.collections],
    };
    logActivity({
      type: "collect",
      title: "Waste Collected",
      description: `Collected ${describeType(report.type)} from ${report.location}`,
      tokens: report.collectorTokens,
    });
    return state;
  });

  return record;
}

export function redeemReward(reward: { id: number; name: string; cost: number }): boolean {
  if (state.tokens < reward.cost) return false;

  setState((prev) => {
    state = {
      ...prev,
      tokens: prev.tokens - reward.cost,
      redemptions: [
        { id: uid(), rewardId: reward.id, name: reward.name, cost: reward.cost, redeemedAt: Date.now() },
        ...prev.redemptions,
      ],
    };
    logActivity({
      type: "redeem",
      title: "Reward Redeemed",
      description: `Redeemed ${reward.name}`,
      tokens: -reward.cost,
    });
    return state;
  });

  return true;
}

export function dailyCheckIn(): number {
  const now = Date.now();
  if (state.lastCheckIn && now - state.lastCheckIn < DAY) return 0;

  const isConsecutive = state.lastCheckIn ? now - state.lastCheckIn < DAY * 2 : false;
  const bonus = 2;

  setState((prev) => {
    state = {
      ...prev,
      tokens: prev.tokens + bonus,
      streakDays: isConsecutive ? prev.streakDays + 1 : 1,
      lastCheckIn: now,
    };
    logActivity({
      type: "checkin",
      title: "Daily Check-in",
      description: "Checked in for the day",
      tokens: bonus,
    });
    return state;
  });

  return bonus;
}

export function updateProfile(partial: Partial<ProfileData>) {
  setState((prev) => ({ ...prev, profile: { ...prev.profile, ...partial } }));
}

export function setNotification(key: keyof NotificationPrefs, value: boolean) {
  setState((prev) => ({ ...prev, notifications: { ...prev.notifications, [key]: value } }));
}

export function setPrivacy<K extends keyof PrivacyPrefs>(key: K, value: PrivacyPrefs[K]) {
  setState((prev) => ({ ...prev, privacy: { ...prev.privacy, [key]: value } }));
}

export function resetAllData() {
  state = seedState();
  persist();
}

export function exportDataBlob(): Blob {
  return new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
}

// ---------------------------------------------------------------------------
// Derived selectors
// ---------------------------------------------------------------------------

export function describeType(type: string): string {
  const map: Record<string, string> = {
    plastic: "plastic waste",
    organic: "organic waste",
    electronic: "electronic waste",
    metal: "scrap metal",
    glass: "glass waste",
    hazardous: "hazardous waste",
    construction: "construction debris",
    mixed: "mixed waste",
    other: "waste",
  };
  return map[type] ?? "waste";
}

export function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

export function getLevel(tokens: number): { level: number; nextLevelTokens: number; title: string } {
  const level = Math.max(1, Math.floor(tokens / 200) + 1);
  const nextLevelTokens = level * 200 + 200;
  const titles = ["Newcomer", "Green Starter", "Waste Warrior", "Eco Advocate", "Eco Champion", "Sustainability Hero"];
  const title = titles[Math.min(titles.length - 1, level - 1)];
  return { level, nextLevelTokens, title };
}

export function getMonthlyTokens(state: AppState): number {
  const monthAgo = Date.now() - DAY * 30;
  return state.activity.filter((a) => a.timestamp >= monthAgo).reduce((sum, a) => sum + a.tokens, 0);
}

export function getReportsThisMonth(state: AppState): number {
  const monthAgo = Date.now() - DAY * 30;
  return state.reports.filter((r) => r.source === "user" && r.createdAt >= monthAgo).length;
}

export interface Achievement {
  name: string;
  description: string;
  earned: boolean;
}

export function getAchievements(state: AppState): Achievement[] {
  const userReports = state.reports.filter((r) => r.source === "user");
  const photoReports = userReports.filter((r) => r.hasPhoto);
  return [
    { name: "First Reporter", description: "Submit your first waste report", earned: userReports.length >= 1 },
    { name: "Collector Hero", description: "Complete 10 collection tasks", earned: state.collections.length >= 10 },
    { name: "Photo Master", description: "Submit 10 reports with photos", earned: photoReports.length >= 10 },
    { name: "Community Leader", description: "Maintain top 10% ranking", earned: state.tokens >= 1500 },
    { name: "Streak Master", description: "Maintain a 30-day activity streak", earned: state.streakDays >= 30 },
    { name: "Eco Champion", description: "Earn 2000 total CleanTokens", earned: state.tokens >= 2000 },
  ];
}

// Baseline figures representing the demo account's history prior to any
// in-app actions, shared by the Dashboard and Settings pages so the numbers
// they show stay consistent with each other.
export const BASELINE_REPORTS = 11;
export const BASELINE_COLLECTED_KG = 19;

export function getTotalReports(state: AppState): number {
  return BASELINE_REPORTS + state.reports.filter((r) => r.source === "user").length;
}

export function getTotalCollectedKg(state: AppState): number {
  const collectedKg = state.collections.reduce((sum, c) => sum + c.weightKg, 0);
  return Math.round((BASELINE_COLLECTED_KG + collectedKg) * 10) / 10;
}

export function getCommunityRank(tokens: number): number {
  return Math.max(1, 43 - Math.floor(tokens / 50));
}

export function getEnvironmentalImpact(state: AppState) {
  const totalKg = state.collections.reduce((sum, c) => sum + c.weightKg, 0);
  return {
    totalKg: Math.round(totalKg * 10) / 10,
    co2SavedKg: Math.round(totalKg * 0.63 * 10) / 10,
    waterSavedL: Math.round(totalKg * 5),
    treesEquivalent: Math.max(0, Math.round(totalKg / 8)),
  };
}
