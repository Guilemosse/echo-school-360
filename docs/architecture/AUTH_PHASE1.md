# Echo School 360 — Auth.js / Fase 1

## Escopo

Esta fase instala a infraestrutura Auth.js e cria
um endpoint protegido, sem habilitar login real.

- `src/auth.ts`: configuração de sessão Auth.js
- `/api/auth/*`: Route Handlers oficiais
- `/api/v1/session`: exige sessão Auth.js válida

## Regras obrigatórias

1. Cookies `echo_role` e `echo_name` não autorizam APIs.
2. O login demonstrativo não gera uma sessão real.
3. Endpoints protegidos verificam a identidade
   novamente no servidor.
4. Nenhum dado de estudantes é retornado nesta fase.
5. A proteção atual de páginas não é considerada
   uma garantia de autorização.
6. Não migrar funcionalidades para o backend antes
   de definir instituições, usuários e vínculos.
7. Não habilitar usuários reais com senha demonstrativa.

## Próxima fase

- PostgreSQL e migrações versionadas.
- Tabelas de instituição, usuário e vínculo.
- Identidade real com provedor configurado.
- Autorização por perfil, instituição e recurso.
- Revogação, expiração e auditoria de sessões.
- Rate limiting e proteção contra abuso.
- Integração do login existente com Auth.js.
- Testes de autorização cruzada entre usuários.
- Desativação segura dos cookies demonstrativos.

## Operação

Configurar `AUTH_SECRET` com segredo aleatório
e armazená-lo fora do repositório.

Não publicar `.env.local` nem segredos no Git.

A Fase 1 não substitui o login existente e não
deve ser tratada como autenticação pronta para uso.
