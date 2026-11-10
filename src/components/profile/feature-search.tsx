"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Feature = { label: string; icon: string; href?: string };
type Tab = "resultados" | "sugestoes";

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
  const [tab, setTab] = useState<Tab>("resultados");
  const root = `/${pathname.split("/")[1] || ""}`;
  const features = useMemo(() => searchableFeatures(menu, root), [menu, root]);
  const term = normalizeFeatureText(query);
  const results = useMemo(() => features.filter((item) => normalizeFeatureText(item.label).includes(term)), [features, term]);
  const suggestions = useMemo(() => features.filter((item) => item.href !== pathname).slice(0, 6), [features, pathname]);
  const displayed = tab === "sugestoes" ? suggestions : term ? results : features;

  return (
    <section className="feature-search" aria-label="Pesquisa de funcionalidades">
      <label className="feature-search-label" htmlFor="feature-search-input">Pesquisar funcionalidades</label>
      <input
        id="feature-search-input"
        className="feature-search-input"
        type="search"
        autoComplete="off"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setTab("resultados"); }}
        placeholder="Ex.: calendário, frequência, notas..."
        aria-controls="feature-search-list"
      />
      <div className="feature-search-tabs" role="tablist" aria-label="Opções da pesquisa">
        <button type="button" role="tab" aria-selected={tab === "resultados"} onClick={() => setTab("resultados")}>Resultados</button>
        <button type="button" role="tab" aria-selected={tab === "sugestoes"} onClick={() => setTab("sugestoes")}>Sugestões</button>
      </div>
      <div id="feature-search-list" className="feature-search-list" role="tabpanel" aria-live="polite">
        {displayed.length === 0 ? (
          <p className="feature-search-empty">Nenhuma funcionalidade encontrada para este perfil.</p>
        ) : (
          <ul>
            {displayed.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setQuery("")}>
                  <span aria-hidden="true">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
