import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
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
    files: ['src/core/**/*.{ts,tsx}', 'src/models/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react/*', 'react-dom', 'react-dom/*'],
              message:
                'Lapisan core dan models tidak boleh bergantung pada React.',
            },
            {
              group: [
                '**/components',
                '**/components/**',
                '**/controller',
                '**/controller/**',
              ],
              message:
                'Lapisan core dan models tidak boleh bergantung pada modul UI/controller.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        {
          name: 'window',
          message:
            'Lapisan core dan models tidak boleh mengakses global DOM window.',
        },
        {
          name: 'document',
          message:
            'Lapisan core dan models tidak boleh mengakses global DOM document.',
        },
      ],
    },
  },
])
