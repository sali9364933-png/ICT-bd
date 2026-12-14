import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'src/**/*', 'server.ts', 'serverApp.ts', 'api/**/*', '*.config.*']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
