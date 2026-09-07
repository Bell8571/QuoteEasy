/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare const __APP_VERSION__: string

interface ImportMetaEnv {
  readonly VITE_GUMROAD_STORE_URL?: string
  readonly VITE_GUMROAD_PRODUCT_ID?: string
  readonly VITE_STORE_PRICE?: string
  readonly VITE_STORE_PRODUCT_NAME?: string
  readonly VITE_LEGAL_BASE_URL?: string
  readonly VITE_BASE_PATH?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
