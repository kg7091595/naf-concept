"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Item = { href: string; label: string };

/** Nav list that marks the current page. */
export function NavLinks({ items }: { items: Item[] }) {
  const pathname = usePathname() ?? "";
  return (
    <ul>
      {items.map((it) => (
        <li key={it.href}>
          <Link href={it.href} aria-current={pathname === it.href || pathname.startsWith(it.href + "/") ? "page" : undefined}>
            {it.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Mobile menu: a <details> disclosure that closes itself after navigation. */
export function MobileMenu({ items, label }: { items: Item[]; label: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);
  return (
    <details className="menu" ref={ref}>
      <summary>{label}</summary>
      <nav aria-label={label}>
        <NavLinks items={items} />
      </nav>
    </details>
  );
}
