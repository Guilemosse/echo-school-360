import type { DemoUser } from "./roles";

export const demoUsers: DemoUser[] = [
  {
    identifier: "gestor",
    password: "1234",
    name: "Mariana Oliveira",
    role: "gestor",
  },
  {
    identifier: "professor",
    password: "1234",
    name: "Carlos Almeida",
    role: "professor",
  },
  {
    identifier: "aluno",
    password: "1234",
    name: "João Pedro Santos",
    role: "aluno",
  },
  {
    identifier: "responsavel",
    password: "1234",
    name: "Ana Santos",
    role: "responsavel",
  },
];

export function authenticateDemoUser(
  identifier: string,
  password: string
) {
  return demoUsers.find(
    (user) =>
      user.identifier.toLowerCase() ===
        identifier.trim().toLowerCase() &&
      user.password === password
  );
}
