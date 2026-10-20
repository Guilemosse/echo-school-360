import { AccessState } from "@/components/auth/access-state";

export default function PerfilInvalidoPage() {
  return (
    <AccessState
      code="!"
      title="Perfil não reconhecido"
      description="Existe uma identificação de acesso, mas o perfil associado não corresponde a nenhum dos perfis reconhecidos pelo Echo School."
      primaryLabel="Entrar novamente"
      primaryHref="/login"
      allowBack={false}
    />
  );
}
