/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WS_URL: string;
  readonly VITE_GUIDE_API_URL: string;
  readonly VITE_COLORING_WS_URL: string;  
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
