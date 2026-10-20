"use client";

import { useState } from "react";
import { QUICK_MESSAGES } from "@/lib/chat/chat-quick-replies";
import type { ChatRole } from "@/lib/chat/chat-config";

type Props = {
  viewer: ChatRole;
  studentName: string;
  onSelect: (text: string) => void;
};

export function QuickReplyPicker({
  viewer,
  studentName,
  onSelect,
}: Props) {
  const [categoryId, setCategoryId] = useState("");
  const categories = QUICK_MESSAGES[viewer] ?? [];
  const category = categories.find(
    (item) => item.id === categoryId
  );

  if (categories.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Mensagens rápidas"
      style={{
        display: "grid",
        gap: 10,
        padding: 12,
        border: "1px solid #dbe3ec",
        borderRadius: 12,
        marginBlock: 12,
      }}
    >
      <strong>Mensagens rápidas</strong>

      <label style={{ display: "grid", gap: 5 }}>
        <span>Categoria</span>
        <select
          value={categoryId}
          onChange={(event) =>
            setCategoryId(event.target.value)
          }
        >
          <option value="">Selecione uma categoria</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      {category && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {category.options.map((option) => (
            <button
              key={`${category.id}-${option.label}`}
              type="button"
              onClick={() =>
                onSelect(
                  option.text.replaceAll(
                    "{aluno}",
                    studentName
                  )
                )
              }
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      <small>
        O texto selecionado poderá ser editado antes
        do envio.
      </small>
    </section>
  );
}
