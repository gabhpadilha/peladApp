# Regras de código (valem para toda rota)

Enxugado em 2026-12-06 (era um modelo genérico de 470 linhas, com Prisma, Drizzle, Sentry e React Query, que o projeto não usa). Stack, Cache Components e gotchas do Next 16 estão no `CLAUDE.md`.

## Estrutura de uma rota

```
app/<rota>/
├── page.tsx          # Server Component: lê dados do _data-access, confere login/permissão, passa props
├── _components/      # componentes só desta rota (client só quando precisa)
├── _actions/         # Server Actions ("use server"): toda mutação
└── _data-access/     # leituras do Supabase, no servidor
```

- Pastas com `_` não viram rota. O nome é sempre `_components`, `_actions`, `_data-access`.
- Componente usado por **uma** rota fica no `_components/` dela. Só vai para `components/` (raiz) quando já é usado em mais de uma; na dúvida, pergunte.
- Regra de negócio e conta (OVR, sorteio, prêmios) ficam em `lib/`, nunca dentro de componente.

## Server x Client

- Server Component por padrão. `"use client"` só nas folhas: estado, effects, eventos, APIs do browser, animação.
- Client Component nunca chama o Supabase nem o banco: recebe dados por props e muda dados por Server Action.

## Server Actions (padrão do projeto)

```ts
"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUserId } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({ nickname: z.string().trim().min(2).max(20) });
export type UpdateResult = { success: true } | { success: false; message: string };

export async function updateNickname(input: z.infer<typeof schema>): Promise<UpdateResult> {
  await requireUserId("/eu");
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Confira o apelido." };
  const { error } = await (await createClient()).rpc("...", { ... });
  if (error) {
    console.error("updateNickname", error);          // o detalhe técnico fica no log
    return { success: false, message: "Não deu certo agora. Confira a conexão e tente de novo." };
  }
  revalidatePath("/eu");
  return { success: true };
}
```

- Sempre: login conferido, entrada validada com Zod, resultado tipado, mensagem de erro sem termo técnico (veja `design-system.md`).
- Permissão de verdade fica no banco (RLS e funções); a checagem no servidor é a segunda camada, não a única.
- Chave secreta (`lib/supabase/admin.ts`) só em Server Action, Route Handler ou `_data-access/`, nunca chega ao client.

## Formulários

shadcn/ui + React Hook Form + Zod (`@hookform/resolvers`), como em https://ui.shadcn.com/docs/forms/react-hook-form. O mesmo schema Zod valida no client e na action.

## Nomes

- Eventos com `handle` (`handleSubmit`); booleanos com verbo (`isLoading`, `hasError`, `canSubmit`); hooks com `use`.
- Palavras inteiras, menos `err`, `req`, `res`, `props`, `ref`.
- Comentário JSDoc curto em função exportada de `lib/` e em action, dizendo o que faz e por quê.

## Estilo

- Tailwind só; nada de CSS inline nem styled-components. Componentes pequenos, uma responsabilidade cada.
- Componente grande e pesado (vídeo, canvas, 3D) entra com `dynamic()` para não pesar a primeira carga.
