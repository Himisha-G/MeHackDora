/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WS_URL: string;
  readonly VITE_GUIDE_API_URL: string;
  readonly VITE_COLORING_WS_URL: string;  
  readonly VITE_FRIENDBOT_WS_URL: string;
  readonly VITE_AUTH_BACKEND_URL: string; 
  readonly VITE_GOOGLE_CLIENT_ID: string;  

}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
