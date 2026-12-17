import type { Config } from "@react-router/dev/config";
import { vercelPreset } from "@vercel/react-router/vite";

export default {
  ssr: true,
  // Vercel sets VERCEL=1 during its builds; locally we keep the plain Node server output.
  presets: process.env.VERCEL ? [vercelPreset()] : [],
} satisfies Config;
