import { Inter } from "next/font/google";

/**
 * The site's typeface, loaded once by next/font for both the public site and /admin. Its CSS variable is
 * the `var(--font-inter)` that the generated tokens' `font.sans` starts with.
 */
export const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
