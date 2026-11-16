import assert from "node:assert/strict";
import test from "node:test";

import { getUnreadMessages } from "../src/lib/chat/chat-notifications.ts";

const messages = [
  {
    id: "m1",
    threadId: "student-1",
    from: "professor",
    author: "Carlos Almeida",
    text: "Mensagem enviada pelo professor",
    sentAt: "2026-11-16T10:00:00.000Z",
  },
  {
    id: "m2",
    threadId: "student-1",
    from: "responsavel",
    author: "Ana Santos",
    text: "Resposta do responsável",
    sentAt: "2026-11-16T10:01:00.000Z",
  },
  {
    id: "m3",
    threadId: "student-1",
    from: "professor",
    author: "Carlos Almeida",
    text: "Nova mensagem do professor",
    sentAt: "2026-11-16T10:02:00.000Z",
  },
];

test("notificações incluem somente mensagens recebidas após a última leitura", () => {
  assert.deepEqual(
    getUnreadMessages(messages, "responsavel", "m2").map(({ id }) => id),
    ["m3"]
  );
});

test("sem recibo de leitura, notifica mensagens recebidas e ignora as próprias", () => {
  assert.deepEqual(
    getUnreadMessages(messages, "responsavel", null).map(({ id }) => id),
    ["m1", "m3"]
  );
});

test("não há notificações de mensagens próprias", () => {
  assert.deepEqual(
    getUnreadMessages(
      messages.filter((message) => message.from === "professor"),
      "professor",
      null
    ),
    []
  );
});

test("recibo não encontrado não descarta mensagens recebidas", () => {
  assert.deepEqual(
    getUnreadMessages(messages, "responsavel", "removed-message").map(
      ({ id }) => id
    ),
    ["m1", "m3"]
  );
});
