import { AccessState } from "@/components/auth/access-state";

export default function AcessoNegadoPage() {
  return (
    <AccessState
      code="403"
      title="Acesso não permitido"
      description="O perfil atualmente autenticado não possui permissão para acessar esta área do Echo School."
      primaryLabel="Trocar usuário"
      primaryHref="/login"
    />
  );
}
