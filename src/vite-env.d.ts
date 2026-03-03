/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_AUTH_GOOGLE_ENDPOINT?: string;
  readonly VITE_DRIVE_SYNC_ENDPOINT?: string;
  readonly VITE_DRIVE_CLIENT_FOLDER_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
