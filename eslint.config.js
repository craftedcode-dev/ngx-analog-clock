// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = tseslint.config(
	{
		ignores: ['dist/', 'coverage/', '.angular/', 'node_modules/', '**/__screenshots__/'],
	},
	{
		files: ['**/*.ts'],
		extends: [
			eslint.configs.recommended,
			...tseslint.configs.recommended,
			...tseslint.configs.stylistic,
			...angular.configs.tsRecommended,
		],
		processor: angular.processInlineTemplates,
		rules: {
			// `const { label, ...rest } = config` is how a key is left out of a copy
			'@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
		},
	},
	{
		// Library: selectors start with "ngx"
		files: ['projects/ngx-analog-clock/**/*.ts'],
		rules: {
			'@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'ngx', style: 'kebab-case' }],
			'@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'ngx', style: 'camelCase' }],
		},
	},
	{
		// Demo: pages use "app", the playground form controls "pg"
		files: ['projects/demo/**/*.ts'],
		rules: {
			'@angular-eslint/component-selector': ['error', { type: 'element', prefix: ['app', 'pg'], style: 'kebab-case' }],
			'@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: ['app', 'pg'], style: 'camelCase' }],
		},
	},
	{
		// Tests reach into private members and use loose values on purpose
		files: ['**/*.spec.ts', '**/test-setup.ts'],
		rules: {
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/no-empty-function': 'off',
			'@angular-eslint/component-selector': 'off',
			'@angular-eslint/component-class-suffix': 'off',
			'@angular-eslint/prefer-on-push-component-change-detection': 'off',
		},
	},
	{
		files: ['**/*.html'],
		extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
		rules: {
			// A <label> around a <button role="switch"> labels that button
			'@angular-eslint/template/label-has-associated-control': ['error', { controlComponents: ['button'] }],
		},
	},
);
