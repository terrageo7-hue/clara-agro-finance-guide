import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUp, Info, Menu, MessageSquare, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { GREETING, SUGGESTIONS, answer, type Reply } from "@/lib/finance/clara";
import { BlockView, GroupsCard, Notice } from "./Blocks";
import { Logo } from "./Logo";

type Message =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "clara"; reply: Reply }
  | { id: string; role: "error"; text: string; retry: string };

interface Conversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: Message[];
}

const STORAGE_KEY = "contaclara.conversas.v1";
const DEMO_LABEL = "Demonstração · Dados fictícios";

function loadConversations(): Conversation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Conversation[]) : [];
  } catch {
    return [];
  }
}

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n\n").map((p, i) => (
        <p key={i}>
          {p.split("**").map((part, j) =>
            j % 2 === 1 ? (
              <strong key={j} className="font-semibold">
                {part}
              </strong>
            ) : (
              part
            ),
          )}
        </p>
      ))}
    </>
  );
}

function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-notice-border bg-notice px-2.5 py-1 text-xs font-medium text-notice-foreground",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-notice-foreground" aria-hidden />
      {DEMO_LABEL}
    </span>
  );
}

function ClaraBubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2 sm:gap-3">
      <Logo className="mt-0.5 size-7 sm:size-8" />
      <div className="min-w-0 flex-1 space-y-3">{children}</div>
    </div>
  );
}

function AboutDialog({ children }: { children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">Sobre esta demonstração</DialogTitle>
          <DialogDescription>
            Demonstração educacional de IA, MCP e APIs financeiras. Nenhum banco está conectado.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-semibold">Etapa 1 · o que funciona agora</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
              <li>Dados fictícios: 14 contas e 16 transações, guardados dentro da própria aplicação.</li>
              <li>Coletados da Plaid Sandbox e normalizados antes de entrar aqui. A Pluggy foi a fonte de documentação pesquisada via MCP.</li>
              <li>Os cálculos são feitos pela aplicação sobre esses dados. Nada é atualizado em tempo real.</li>
              <li>Só consulta: sem pagamentos, transferências, contratação ou recomendação.</li>
              <li>O histórico de conversas fica salvo apenas neste navegador.</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold">Etapa 2 · preparada, não ativada</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
              <li>Os MCPs locais não estão conectados a esta aplicação.</li>
              <li>Uma integração ativa precisa de um servidor próprio, com as chaves guardadas só no servidor.</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Sidebar({
  conversations,
  activeId,
  onNew,
  onOpen,
  onDelete,
}: {
  conversations: Conversation[];
  activeId: string | null;
  onNew: () => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-4 pb-4 pt-5">
        <Logo inverted />
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-semibold leading-tight">ContaClara Agro</p>
          <p className="truncate text-xs text-sidebar-foreground/70">Cooperativa digital</p>
        </div>
      </div>
      <div className="px-3">
        <button
          type="button"
          onClick={onNew}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-sidebar-primary px-3 py-2.5 text-sm font-semibold text-sidebar-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring"
        >
          <Plus className="size-4" aria-hidden />
          Nova conversa
        </button>
      </div>
      <p className="px-4 pb-1 pt-5 text-xs font-medium uppercase tracking-wide text-sidebar-foreground/60">
        Histórico
      </p>
      <nav aria-label="Histórico de conversas" className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {conversations.length === 0 ? (
          <p className="px-2 py-2 text-sm text-sidebar-foreground/60">Suas conversas aparecem aqui.</p>
        ) : (
          <ul className="space-y-0.5">
            {conversations.map((c) => (
              <li
                key={c.id}
                className={cn(
                  "group grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-lg",
                  c.id === activeId ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/60",
                )}
              >
                <button
                  type="button"
                  onClick={() => onOpen(c.id)}
                  aria-current={c.id === activeId ? "true" : undefined}
                  className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-2 text-left text-sm focus-visible:outline-2 focus-visible:outline-sidebar-ring"
                >
                  <MessageSquare className="size-4 shrink-0 opacity-70" aria-hidden />
                  <span className="truncate">{c.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(c.id)}
                  aria-label={`Apagar conversa: ${c.title}`}
                  className="mr-1 grid size-8 place-items-center rounded-md text-sidebar-foreground/60 hover:bg-sidebar-border hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </nav>
      <div className="border-t border-sidebar-border p-3 text-xs text-sidebar-foreground/70">
        <p className="font-medium text-sidebar-foreground">Demonstração local</p>
        <p>Sem integração ativa com bancos. Histórico salvo só neste navegador.</p>
      </div>
    </div>
  );
}

export function ChatApp() {
  const [hydrated, setHydrated] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setConversations(loadConversations());
    setHydrated(true);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }, [conversations, hydrated]);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const messages = active?.messages ?? [];
  const pending = pendingId !== null;

  useEffect(() => {
    if (messages.length > 0 || pending) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, pending, activeId]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [draft]);

  function append(id: string, message: Message) {
    setConversations((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, updatedAt: Date.now(), messages: [...c.messages, message] } : c))
        .sort((a, b) => b.updatedAt - a.updatedAt),
    );
  }

  function send(raw: string) {
    const text = raw.trim();
    if (!text || pending) return;

    let id = activeId;
    if (!id || !conversations.some((c) => c.id === id)) {
      const created: Conversation = {
        id: crypto.randomUUID(),
        title: text.length > 44 ? `${text.slice(0, 44)}…` : text,
        updatedAt: Date.now(),
        messages: [],
      };
      id = created.id;
      setConversations((prev) => [created, ...prev]);
      setActiveId(id);
    }
    const conversationId = id;
    append(conversationId, { id: crypto.randomUUID(), role: "user", text });
    setDraft("");
    setPendingId(conversationId);

    timerRef.current = window.setTimeout(() => {
      try {
        append(conversationId, { id: crypto.randomUUID(), role: "clara", reply: answer(text) });
      } catch {
        append(conversationId, {
          id: crypto.randomUUID(),
          role: "error",
          text: "Não consegui calcular essa resposta agora. Seus dados não foram alterados. Tente enviar de novo.",
          retry: text,
        });
      } finally {
        timerRef.current = null;
        setPendingId(null);
      }
    }, 450);
  }

  function newConversation() {
    setActiveId(null);
    setDraft("");
    setMenuOpen(false);
    inputRef.current?.focus();
  }

  function openConversation(id: string) {
    setActiveId(id);
    setMenuOpen(false);
  }

  function deleteConversation(id: string) {
    if (id === pendingId) {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      setPendingId(null);
    }
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (id === activeId) setActiveId(null);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(draft);
    }
  }

  const sidebar = (
    <Sidebar
      conversations={conversations}
      activeId={activeId}
      onNew={newConversation}
      onOpen={openConversation}
      onDelete={deleteConversation}
    />
  );
  const canSend = draft.trim().length > 0 && !pending;

  return (
    <div className="flex h-dvh overflow-hidden bg-background" data-hydrated={hydrated}>
      <aside className="hidden w-72 shrink-0 md:block">{sidebar}</aside>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[85vw] max-w-xs border-0 p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Nova conversa e histórico</SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b bg-card">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2.5 md:px-6">
            <div className="flex items-center gap-2 md:hidden">
              <Button variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="Abrir menu e histórico">
                <Menu className="size-5" aria-hidden />
              </Button>
              <Logo className="size-8" />
            </div>
            <div className="hidden md:block" />
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-semibold leading-tight md:text-lg">
                <span className="md:hidden">ContaClara Agro</span>
                <span className="hidden md:inline">Conversa com a Clara</span>
              </h1>
              <p className="truncate text-xs text-muted-foreground">Consulta de contas, saldos e gastos</p>
            </div>
            <div className="flex items-center gap-1">
              <DemoBadge className="hidden sm:inline-flex" />
              <AboutDialog>
                <Button variant="ghost" size="icon" aria-label="Sobre esta demonstração">
                  <Info className="size-5" aria-hidden />
                </Button>
              </AboutDialog>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={newConversation}
                aria-label="Nova conversa"
              >
                <Plus className="size-5" aria-hidden />
              </Button>
            </div>
          </div>
          <div className="border-t border-notice-border bg-notice px-3 py-1 text-center text-xs font-medium text-notice-foreground sm:hidden">
            {DEMO_LABEL}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl space-y-5 px-3 py-5 md:px-6 md:py-8">
            <ClaraBubble>
              <p className="font-display text-lg leading-snug md:text-xl">{GREETING}</p>
              {messages.length === 0 && (
                <>
                  <p className="text-sm text-muted-foreground">
                    Um retrato das suas 14 contas, em três grupos. Toque num grupo para ver cada conta.
                  </p>
                  <GroupsCard />
                </>
              )}
            </ClaraBubble>

            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                    {m.text}
                  </p>
                </div>
              ) : m.role === "clara" ? (
                <ClaraBubble key={m.id}>
                  <div className="space-y-2 text-[15px] leading-relaxed">
                    <RichText text={m.reply.text} />
                  </div>
                  {m.reply.blocks.map((b, i) => (
                    <BlockView key={i} block={b} />
                  ))}
                  <p className="text-xs text-muted-foreground">{m.reply.basis}</p>
                  {m.reply.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {m.reply.followUps.map((s) => (
                        <button
                          key={s}
                          type="button"
                          disabled={pending}
                          onClick={() => send(s)}
                          className="rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent disabled:opacity-50"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </ClaraBubble>
              ) : (
                <ClaraBubble key={m.id}>
                  <div role="alert" className="space-y-2">
                    <Notice>{m.text}</Notice>
                    <Button variant="outline" size="sm" onClick={() => send(m.retry)} disabled={pending}>
                      <RotateCcw className="size-4" aria-hidden />
                      Tentar novamente
                    </Button>
                  </div>
                </ClaraBubble>
              ),
            )}

            {pending && activeId === pendingId && (
              <ClaraBubble>
                <p role="status" className="flex items-center gap-2 pt-1.5 text-sm text-muted-foreground">
                  <span className="flex gap-1" aria-hidden>
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-primary" />
                  </span>
                  Clara está calculando com os dados locais…
                </p>
              </ClaraBubble>
            )}
            <div ref={endRef} />
          </div>
        </main>

        <footer className="border-t bg-card">
          <div className="mx-auto w-full max-w-3xl px-3 pb-3 pt-2 md:px-6">
            <div
              className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0"
              aria-label="Sugestões de perguntas"
              role="group"
            >
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={pending}
                  onClick={() => send(s)}
                  className="shrink-0 rounded-full border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
            {saveFailed && (
              <p className="pb-2 text-xs text-notice-foreground">
                Não consegui salvar o histórico neste navegador. A conversa continua, mas pode se perder ao fechar a página.
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(draft);
              }}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 rounded-2xl border border-input bg-background p-1.5 focus-within:ring-3 focus-within:ring-ring/30"
            >
              <label htmlFor="mensagem" className="sr-only">
                Mensagem para a Clara
              </label>
              <textarea
                id="mensagem"
                ref={inputRef}
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Pergunte à Clara"
                className="max-h-36 min-h-10 w-full resize-none bg-transparent px-3 py-2 text-base outline-hidden placeholder:text-muted-foreground md:text-sm"
              />
              <Button type="submit" size="icon" disabled={!canSend} aria-label="Enviar mensagem" className="rounded-xl">
                <ArrowUp className="size-5" aria-hidden />
              </Button>
            </form>
            <p className="pt-1.5 text-center text-[11px] text-muted-foreground">
              Enter envia · Shift+Enter quebra a linha · Só consulta, sem operações bancárias
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
