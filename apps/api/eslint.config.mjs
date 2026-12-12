import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**", "prisma/**"] },
  ...tseslint.configs.recommended,
  {
    rules: {
      // Nest's DI relies on emitted decorator metadata for parameter types.
      "@typescript-eslint/consistent-type-imports": "off",
    },
  },
);
