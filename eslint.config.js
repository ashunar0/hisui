import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  // src/hono/generated は src/components/ui から、packages/hono/src/components は packages/react から作る。元のほうを見る
  globalIgnores(['**/dist', '**/.next/**', 'src/hono/generated', 'packages/hono/src/components']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/components/ui/**/*.{ts,tsx}', 'packages/react/src/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Hono の signal で書いたもの。React の規則は、signal への代入を state の書き換えとみなしてエラーにする
    files: [
      'src/hono/**/*.{ts,tsx}',
      'packages/hono/src/**/*.{ts,tsx}',
      'examples/hono/**/*.{ts,tsx}',
      'playground/hono/signal/{a,b}/**/*.{ts,tsx}',
      'playground/hono/signal/{demo,samples}-signal.tsx',
      'site/**/*.{ts,tsx}',
    ],
    // ドキュメントサイトに載せる React のコード
    ignores: ['**/*.react.tsx'],
    rules: {
      'react-hooks/immutability': 'off',
      'react-hooks/refs': 'off',
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // 確認用の画面。編集しながら見るものではないので、Fast Refresh の規則は要らない
    files: ['playground/check/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // Next.js App Router の page/layout は metadata 等 component 以外も export する
    files: ['docs-next/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': [
        'warn',
        {
          allowExportNames: ['metadata', 'generateMetadata', 'viewport', 'dynamic', 'revalidate'],
        },
      ],
    },
  },
])
