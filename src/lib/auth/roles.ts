export const AUTH_COOKIE_ROLE = "echo_role";
export const AUTH_COOKIE_NAME = "echo_name";

export type UserRole =
  | "gestor"
  | "professor"
  | "aluno"
  | "responsavel";

export type DemoUser = {
  identifier: string;
  password: string;
  name: string;
  role: UserRole;
};

export const roleHome: Record<UserRole, string> = {
  gestor: "/gestor",
  professor: "/professor",
  aluno: "/aluno",
  responsavel: "/responsavel",
};

export function isUserRole(
  value: string | undefined
): value is UserRole {
  return (
    value === "gestor" ||
    value === "professor" ||
    value === "aluno" ||
    value === "responsavel"
  );
}
