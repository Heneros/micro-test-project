// @ts-check
import eslint from "@eslint/js";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["eslint.config.mjs"],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: "commonjs",
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-floating-promises": "warn",
      "@typescript-eslint/no-unsafe-argument": "warn",
      "prettier/prettier": ["error", { endOfLine: "auto" }],

      semi: ["error", "always"],
      "no-unreachable": "error",
      "no-extra-boolean-cast": "warn",
      "no-empty": "error",
      "no-console": "warn",
      "for-direction": "error",
      "no-process-exit": "off",
      "no-process-env": "off",
      "no-buffer-constructor": "error",
      yoda: "error",
      "no-void": "error",
      "no-useless-return": "error",
      "no-useless-escape": "error",
      "no-useless-concat": "error",
      "no-useless-catch": "error",
      "no-unmodified-loop-condition": "off",
      "no-throw-literal": "error",
      "no-sequences": "error",
      "no-self-compare": "error",
      "no-self-assign": [
        "error",
        {
          props: true,
        },
      ],
      "no-return-await": "error",
      "no-new-func": "error",
      "no-new-wrappers": "error",
      "no-implicit-globals": "off",
    },
  },
);
