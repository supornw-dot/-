import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'public/**', 'vendor/**', 'assets/**', 'audio/**', 'game/**', 'rig/**', 'scenes/**']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
