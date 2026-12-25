export interface DevUser {
  name: string;
  username: string;
  profile_image_90?: string | null;
  profile_image?: string | null;
}

export interface DevArticleApiItem {
  id: number;
  title: string;
  description: string;
  url: string;
  published_at: string;
  readable_publish_date?: string;
  reading_time_minutes: number;
  public_reactions_count: number;
  comments_count: number;
  tag_list: string[] | string;
  tags?: string[] | string;
  cover_image: string | null;
  social_image?: string | null;
  user: DevUser;
}

export interface DevArticleDetailApi extends DevArticleApiItem {
  body_markdown?: string | null;
}

export interface DevArticle {
  id: number;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  readingTimeMinutes: number;
  reactionsCount: number;
  commentsCount: number;
  tags: string[];
  coverImage: string | null;
  authorName: string;
  authorUsername: string;
  authorAvatar: string | null;
}

export interface DevArticleDetail extends DevArticle {
  bodyMarkdown: string;
  blocks: ReaderBlock[];
}

export type ReaderBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; language: string; code: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; items: string[] };

export type CuratedTag =
  | 'angular'
  | 'typescript'
  | 'javascript'
  | 'webdev'
  | 'architecture'
  | 'devops';

export type TimeframeKey = 'week' | 'month' | 'year' | 'latest';

export interface TimeframeOption {
  key: TimeframeKey;
  label: string;
  topDays: number | null;
}

export type ViewTab = 'explore' | 'reading-list' | 'read';

export const CURATED_TAGS: readonly { value: CuratedTag; label: string }[] = [
  { value: 'angular', label: 'Angular' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'webdev', label: 'WebDev' },
  { value: 'architecture', label: 'Arquitetura' },
  { value: 'devops', label: 'DevOps' },
];

export const TIMEFRAME_OPTIONS: readonly TimeframeOption[] = [
  { key: 'week', label: 'Semana', topDays: 7 },
  { key: 'month', label: 'Mês', topDays: 30 },
  { key: 'year', label: 'Ano', topDays: 365 },
  { key: 'latest', label: 'Recentes', topDays: null },
];
