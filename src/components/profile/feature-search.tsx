"use client";

import Link from "next/link";
import type { KeyboardEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

type Feature = { label: string; icon: string; href?: string };

export function normalizeFeatureText(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}

export function searchableFeatures(menu: Feature[], roleRoot: string): Required<Feature>[] {
  const seen = new Set<string>();
  return menu.filter((item): item is Required<Feature> => {
    if (!item.href || !(item.href === roleRoot || item.href.startsWith(`${roleRoot}/`))) return false;
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}

export function FeatureSearch({ menu, pathname }: { menu: Feature[]; pathname: string }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapper = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const root = `/${pathname.split("/")[1] || ""}`;
  const features = useMemo(() => searchableFeatures(menu, root), [menu, root]);
  const term = normalizeFeatureText(query);
  const results = useMemo(() => (
    term ? features.filter((item) => normalizeFeatureText(item.label).includes(term)).slice(0, 8)
      : features.filter((item) => item.href !== pathname).slice(0, 5)
  ), [features, pathname, term]);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { setOpen(false); setActive(-1); input.current?.blur(); }
    if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, results.length - 1)); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    if (event.key === "Enter" && open && results.length) {
      event.preventDefault();
      const selected = results[active >= 0 ? active : 0];
      if (selected) { window.location.assign(selected.href); }
    }
  }

  return (
    <div className="feature-search" ref={wrapper} role="search" aria-label="Buscar funcionalidades">
      <div className="feature-search-field">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" />
        </svg>
        <input
          ref={input}
          id="feature-search-input"
          type="search"
          autoComplete="off"
          placeholder="Buscar funcionalidade..."
          aria-label="Buscar funcionalidade"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => { setQuery(event.target.value); setActive(-1); setOpen(true); }}
          onKeyDown={onKeyDown}
        />
      </div>
      {open && (
        <div id="feature-search-list" className="feature-search-dropdown">
          <div className="feature-search-caption">{term ? "Resultados" : "Sugestões"}</div>
          {results.length ? (
            <ul>
              {results.map((item, index) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={active === index ? "feature-search-active" : undefined}
                    onClick={() => { setOpen(false); setQuery(""); }}
                  >
                    <span aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="feature-search-empty">Nenhuma funcionalidade encontrada neste perfil.</p>}
        </div>
      )}
    </div>
  );
}
