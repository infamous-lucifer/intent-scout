export type SourceType = "reddit" | "hn";

export interface MonitorRow {
  id: number;
  source_type: SourceType;
  target: string;
  keywords: string | null;
  active: number;
}

export interface RawPost {
  external_id: string;
  source: SourceType;
  title: string;
  url: string;
  snippet: string;
  created_at: string;
}

export interface SourceFetchResult {
  posts: RawPost[];
  error?: string;
}
