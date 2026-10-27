# Estratégia de Gerenciamento de Estado

## 1. Objetivo

Definir uma estratégia consistente para compartilhar dados e refletir
alterações entre módulos relacionados do Echo School 360, mantendo
uma experiência unificada para diferentes perfis de usuário.

## 2. Situação atual

O projeto utiliza Next.js, React, dados mockados e armazenamento no
navegador por meio de `localStorage` em diferentes módulos.

Os componentes também utilizam estado local do React para controlar
informações da interface.

Essa abordagem atende às demonstrações atuais, mas exige regras
explícitas para evitar leituras desatualizadas, duplicação de lógica
e divergências entre componentes que representam os mesmos dados.

## 3. Estratégia proposta

### 3.1. Estado da interface

Utilizar o estado local do React (`useState`) para informações
exclusivas de cada componente, como formulários, filtros, seleções
e indicadores de carregamento.

Informações compartilhadas entre módulos não devem depender
exclusivamente do estado local de um componente.

### 3.2. Fonte de verdade por domínio

Cada domínio acadêmico deve ter uma fonte de dados definida e
responsabilidades claras de leitura e gravação.

As funções de acesso aos dados e as regras de negócio devem ficar
nas bibliotecas de domínio apropriadas, e não ser duplicadas
em diferentes componentes.

Enquanto o projeto utilizar dados mockados, o `localStorage` poderá
servir como persistência local para os dados que precisem sobreviver
à navegação ou à atualização da página.

O armazenamento local não deve ser considerado um banco de dados
central compartilhado entre usuários ou dispositivos.

### 3.3. Notificação de alterações

Quando um dado compartilhado for alterado, os componentes que
dependem desse dado precisam conseguir atualizar sua visualização.

Para a implementação baseada em armazenamento local, recomenda-se
um mecanismo comum de notificação para mudanças na mesma aba e
o evento `storage` para mudanças originadas em outras abas.

Os componentes devem se inscrever nas notificações necessárias
e remover suas inscrições quando forem desmontados.

A notificação serve para comunicar que os dados mudaram; ela não
substitui a fonte de verdade nem as regras de negócio.

### 3.4. Separação de responsabilidades

- Bibliotecas de domínio: leitura, gravação, validação e regras de negócio.
- Componentes React: apresentação e interação com o usuário.
- Mecanismo de sincronização: comunicação de alterações entre consumidores.
- Persistência: armazenamento dos dados conforme a estratégia definida
  para cada domínio.

Componentes reutilizáveis devem receber dados e operações por interfaces
claras, evitando implementar novamente regras específicas do domínio.

## 4. Fluxos que precisam ser cobertos

### Aprovação de aula excepcional

1. A coordenação registra a decisão de aprovação.
2. A alteração é persistida pela função responsável pelo domínio.
3. A mudança é comunicada aos componentes interessados.
4. A agenda e o calendário docente atualizam os dados apresentados
   sem depender de uma recarga manual inconsistente.

### Registros do diário

1. O professor registra ou altera informações do diário.
2. A biblioteca responsável valida e persiste a alteração.
3. Os componentes dependentes são notificados ou atualizados.
4. Frequência, avaliações e demais visualizações relacionadas
   apresentam os dados atualizados conforme suas dependências.

## 5. Decisão arquitetural

Para a etapa atual do projeto, recomenda-se manter React e as
bibliotecas de domínio existentes, com persistência local quando
necessária e um mecanismo compartilhado de notificação de alterações.

Não se recomenda introduzir uma biblioteca global de estado apenas
para resolver os fluxos atuais, antes de demonstrar uma necessidade
concreta que a arquitetura existente não consiga atender.

Se o projeto evoluir para múltiplos usuários trabalhando sobre os
mesmos dados, será necessário avaliar uma API e uma persistência
centralizada. Eventos do navegador e `localStorage` não garantem
sincronização entre dispositivos nem consistência no servidor.

## 6. Critérios de aceite e validação

- Aprovação de aula excepcional atualiza os componentes docentes relacionados.
- Alterações do diário refletem nos componentes que dependem dos registros.
- Cada domínio possui uma fonte de dados e operações claramente definidas.
- A lógica de negócio não é duplicada entre componentes reutilizáveis.
- As inscrições em eventos são removidas quando os componentes são desmontados.
- As alterações são verificadas com lint, build e testes funcionais dos fluxos.

## 7. Evolução da estratégia

A implementação deve evoluir de forma incremental, priorizando os
fluxos acadêmicos compartilhados e mantendo a arquitetura simples
enquanto os dados forem mockados.

A adoção de uma solução global de estado ou de sincronização no servidor
deverá ser avaliada conforme as necessidades reais do produto.
