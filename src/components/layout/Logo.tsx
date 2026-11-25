import Image from "next/image";
import { site } from "@/config/site";
import darkInk from "../../../public/brand/qubit-il-wordmark-dark.png";
import whiteInk from "../../../public/brand/qubit-il-wordmark-white.png";

/**
 * Qubit-IL wordmark. Two renditions of the same logo: dark lettering for light mode,
 * white lettering for dark mode (CSS shows the right one, see `.on-light` / `.on-dark` in globals.css).
 */
export function Logo() {
  const cls = "h-8 w-auto";
  return (
    <span className="flex items-center">
      <Image src={darkInk} alt={site.name} className={`on-light ${cls}`} priority />
      <Image src={whiteInk} alt={site.name} className={`on-dark ${cls}`} priority />
    </span>
  );
}
