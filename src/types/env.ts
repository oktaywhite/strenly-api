export interface Env {
  DB: D1Database;
  MEDIA_BUCKET?: R2Bucket;
  API_VERSION: string;
  CDN_BASE_URL: string;
  ALLOWED_ORIGINS: string;
  ADMIN_API_KEY?: string;
}
