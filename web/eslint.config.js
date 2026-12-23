import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

export default defineConfig({ ignores: ["dist/**", "coverage/**"] }, js.configs.recommended, {
  files: ["**/*.{ts,tsx}"],
  extends: [ts.configs.recommended, hooks.configs.flat.recommended],
});
