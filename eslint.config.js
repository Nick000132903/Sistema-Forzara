import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
export default defineConfig([
  globalIgnores(['dist','node_modules']),
  { files:['src/**/*.{js,jsx}'], ...js.configs.recommended, languageOptions:{globals:globals.browser,parserOptions:{ecmaFeatures:{jsx:true}}},plugins:{'react-hooks':reactHooks},rules:{...js.configs.recommended.rules,'no-unused-vars':'warn','react-hooks/rules-of-hooks':'error','react-hooks/exhaustive-deps':'warn'} },
  { files:['tests/**/*.{js,mjs}','*.config.js'], ...js.configs.recommended,languageOptions:{globals:globals.node},rules:{...js.configs.recommended.rules,'no-unused-vars':'warn'} }
]);
