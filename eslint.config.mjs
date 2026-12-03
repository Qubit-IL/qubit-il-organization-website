import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Guardrail for the design skeleton (src/components/ui/primitives.tsx): pages never size text by hand.
  // Pick a style from `type` (or a shared part) instead. Components in src/components/ui may.
  {
    files: ["src/app/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/(^|\\s)([a-z0-9-]+:)*text-(xs|sm|base|lg|[2-9]?xl|\\[[0-9.]+(rem|px)\\])(\\s|$)/]",
          message: "Don't size text by hand: use a style from `type` in primitives.tsx (or add one there).",
        },
        {
          selector: "TemplateElement[value.raw=/(^|\\s)([a-z0-9-]+:)*text-(xs|sm|base|lg|[2-9]?xl|\\[[0-9.]+(rem|px)\\])(\\s|$)/]",
          message: "Don't size text by hand: use a style from `type` in primitives.tsx (or add one there).",
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
