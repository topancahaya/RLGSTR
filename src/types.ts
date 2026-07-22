export type Platform = 'tiktok' | 'instagram';

export interface ContentPost {
  id: string;
  title: string;
  platform: Platform;
  postedAt: string;
  thumbnail: string;
  views1Week: number;
  viewsRealtime: number;
  engagement1Week: number; // percentage, e.g., 5.4 for 5.4%
  engagementRealtime: number;
  followers1Week: number;
  followersRealtime: number;
  likesRealtime?: number;
  commentsRealtime?: number;
  savesRealtime?: number;
  sharesRealtime?: number;
  likes1Week?: number;
  comments1Week?: number;
  saves1Week?: number;
  shares1Week?: number;
  isFeatured: boolean;
  type: 'video' | 'reel' | 'carousel' | 'photo';
  islamicEvent?: {
    name: string;
    relevance: string;
  };
  anomaly?: {
    type: 'drop' | 'spike' | 'mismatch';
    severity: 'warning' | 'critical';
    description: string;
  };
}

export interface DailyMetrics {
  date: string;
  views: number;
  engagement: number; // avg engagement rate
  followers: number; // net followers gained
}

export interface PlatformDailyData {
  date: string;
  tiktokViews: number;
  tiktokEngagement: number;
  tiktokFollowers: number;
  instagramViews: number;
  instagramEngagement: number;
  instagramFollowers: number;
}

export interface IslamicEvent {
  id: string;
  name: string;
  hijriDate: string;
  gregorianDate: string; // YYYY-MM-DD
  description: string;
  suggestedContentHook: string;
}

export interface AnomalyAlert {
  id: string;
  postId: string;
  postTitle: string;
  platform: Platform;
  metric: 'views' | 'engagement' | 'followers';
  type: 'drop' | 'spike' | 'mismatch';
  severity: 'warning' | 'critical';
  description: string;
  detectedAt: string;
  resolved: boolean;
}

export interface AIInsightResponse {
  summary: string;
  strengths: {
    platform: Platform;
    title: string;
    description: string;
  }[];
  weaknesses: {
    platform: Platform;
    title: string;
    description: string;
  }[];
  recommendations: {
    title: string;
    description: string;
    platform: Platform | 'both';
    momentumEvent?: string;
  }[];
}
