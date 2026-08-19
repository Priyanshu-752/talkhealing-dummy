import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const eslintConfig = [
  ...nextVitals,
  ...nextTypescript,
  {
    ignores: [
      '.storybook/**',
      '.next/**',
      'agentic_coding_context_pipeline-main/**',
      'components/elements/**',
      'components/modules/**',
      'coverage/**',
      'node_modules/**',
      'themes/Mantine/**',
      '**/*.story.*',
      '**/*.test.*',
    ],
  },
  {
    rules: {
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',
      '@typescript-eslint/no-wrapper-object-types': 'off',
      'no-var': 'off',
      'prefer-const': 'off',
      'react/display-name': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/rules-of-hooks': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/static-components': 'off',
      'react/jsx-key': 'off',
    },
  },
];

export default eslintConfig;
