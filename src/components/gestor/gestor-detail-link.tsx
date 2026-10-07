import Link from "next/link";

import {
  gestorDetailRoutes,
} from "@/lib/navigation/gestor-details";

import type {
  GestorDetailTarget,
} from "@/lib/navigation/gestor-details";

type Props = {
  target: GestorDetailTarget;
  children: React.ReactNode;
  ariaLabel?: string;
};

export function GestorDetailLink({
  target,
  children,
  ariaLabel,
}: Props) {
  const destination =
    gestorDetailRoutes[target];

  return (
    <Link
      href={destination.href}
      aria-label={
        ariaLabel ??
        `Abrir ${destination.label}`
      }
      className="gestor-detail-link"
    >
      <div className="gestor-detail-link-content">
        {children}
      </div>

      <div className="gestor-detail-link-action">
        <span>
          Ver detalhes
        </span>

        <span
          aria-hidden="true"
          className="gestor-detail-link-arrow"
        >
          →
        </span>
      </div>
    </Link>
  );
}
