/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STAFF_PORTAL_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
