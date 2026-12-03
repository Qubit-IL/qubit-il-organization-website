import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { externalProps } from "@/components/ui/primitives";

const components: MDXComponents = {
  a: ({ href = "", children }) =>
    href.startsWith("/") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} {...externalProps(href)}>
        {children}
      </a>
    ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
