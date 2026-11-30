import { ClientOnly, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Plus,
  MessageSquare,
  Wallet,
  Landmark,
  CreditCard,
  ShieldCheck,
  Info,
  Menu,
  X,
  ChevronRight,
  LockKeyhole,
  CircleHelp,
  History,
  Check,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import logo from "@/assets/caellum-logo.png.asset.json";
import { localFinanceService, answerLocally, balanceTotals, money } from "@/lib/finance/service";
import {
  loadOrCreateThreads,
  saveThreads,
  createThread,
  clearHistory,
  type ChatMessage,
} from "@/lib/finance/history";
import { ReplyResults } from "./results";
const suggestions = [
  { text: "Mostrar minhas contas", Icon: Landmark },
  { text: "Consultar meus saldos", Icon: Wallet },
  { text: "Ver minhas últimas transações", Icon: History },
  { text: "Quanto gastei com alimentação?", Icon: CreditCard },
  { text: "Resumir minhas movimentações", Icon: ArrowUpRight },
];
export function FinanceApp({ threadId }: { threadId?: string }) {
  return (
    <ClientOnly
      fallback={
        <div className="flex h-dvh items-center justify-center text-muted-foreground">
          Abrindo Caellum Finance…
        </div>
      }
    >
      <FinanceWorkspace key={threadId ?? "home"} {...(threadId ? { threadId } : {})} />
    </ClientOnly>
  );
}
function FinanceWorkspace({ threadId }: { threadId?: string }) {
  const [initial] = useState(loadOrCreateThreads);
  const [threads, setThreads] = useState(initial.threads);
  const [storageError, setStorageError] = useState(initial.error);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const alive = useRef(true);
  const navigate = useNavigate();
  const active = threads.find((t) => t.id === threadId) ?? (!threadId ? threads[0] : undefined);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const startThread = (base: typeof threads) => {
    const thread = createThread();
    const next = [thread, ...base];
    const failure = saveThreads(next);
    if (failure) setStorageError(failure);
    setThreads(next);
    void navigate({ to: "/chat/$threadId", params: { threadId: thread.id }, replace: true });
    return thread;
  };
  useEffect(() => {
    if (threads.length === 0) {
      startThread([]);
      return;
    }
    const target = active ?? threads[0];
    if (target && target.id !== threadId)
      void navigate({ to: "/chat/$threadId", params: { threadId: target.id }, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId, active, threads.length, navigate]);
  useEffect(() => {
    if (!aboutOpen && !menuOpen && !clearOpen) textarea.current?.focus();
  }, [aboutOpen, menuOpen, clearOpen, busy]);
  const updateMessages = (messages: ChatMessage[], target = active) => {
    if (!target) return;
    const firstUser = messages.find((m) => m.role === "user")?.parts[0]?.text;
    setThreads((prev) => {
      const next = prev.map((t) =>
        t.id === target.id
          ? { ...t, messages, title: firstUser ?? t.title, updatedAt: new Date().toISOString() }
          : t,
      );
      const failure = saveThreads(next);
      if (failure) setStorageError(failure);
      return next;
    });
  };
  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    const target = active ?? startThread(threads);
    const messages: ChatMessage[] = [
      ...target.messages,
      { id: crypto.randomUUID(), role: "user", parts: [{ type: "text", text: question }] },
    ];
    updateMessages(messages, target);
    setInput("");
    setBusy(true);
    setError("");
    textarea.current?.focus();
    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      const reply = await localFinanceService.answer(
        question,
        messages.flatMap((m) => m.parts.map((p) => p.text)),
      );
      if (!alive.current) return;
      updateMessages(
        [
          ...messages,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            parts: [{ type: "text", text: reply.text }],
            reply,
          },
        ],
        target,
      );
    } catch {
      if (alive.current) {
        setError(
          "Não consegui consultar os dados locais. Sua mensagem foi preservada; tente novamente.",
        );
        setInput(question);
      }
    } finally {
      if (alive.current) {
        setBusy(false);
        textarea.current?.focus();
      }
    }
  };
  const newConversation = () => {
    const thread = createThread();
    const next = [thread, ...threads];
    const failure = saveThreads(next);
    if (failure) setStorageError(failure);
    setThreads(next);
    setMenuOpen(false);
    void navigate({ to: "/chat/$threadId", params: { threadId: thread.id } });
  };
  const metrics = balanceTotals();
  const confirmClearHistory = () => {
    const failure = clearHistory(true);
    if (failure) {
      setError(failure);
      return;
    }
    setStorageError("");
    startThread([]);
    setError("");
    setClearOpen(false);
    setMenuOpen(false);
  };
  const isWelcome = (active?.messages.length ?? 0) === 1;
  return (
    <TooltipProvider>
      <div className="app-shell">
        {menuOpen && (
          <Button
            variant="ghost"
            className="menu-overlay"
            aria-label="Fechar menu"
            onClick={() => setMenuOpen(false)}
          />
        )}
        <aside className={`sidebar ${menuOpen ? "open" : ""}`} aria-label="Menu principal">
          <div className="brand">
            <img src={logo.url} alt="Caellum Finance" className="brand-logo" />
            <div className="brand-name">
              caellum<span>F I N A N C E</span>
            </div>
            <Button
              className="mobile-menu ml-auto"
              variant="navigation"
              size="icon"
              aria-label="Fechar menu"
              onClick={() => setMenuOpen(false)}
            >
              <X />
            </Button>
          </div>
          <Button
            variant="navigation"
            className="new-chat"
            onClick={newConversation}
            disabled={busy}
          >
            <Plus size={16} /> Nova conversa
          </Button>
          <p className="nav-heading">SEU ESPAÇO</p>
          <nav className="sidebar-nav">
            <Button
              variant="navigation"
              className="active"
              onClick={() => {
                setMenuOpen(false);
                textarea.current?.focus();
              }}
            >
              <MessageSquare />
              Conversar com Caio
              <span className="ml-auto size-1.5 rounded-full bg-lavender" />
            </Button>
            <Button
              variant="navigation"
              onClick={() => {
                setMenuOpen(false);
                void send("Mostrar minhas contas");
              }}
              disabled={busy}
            >
              <Landmark />
              Minhas contas
            </Button>
            <Button
              variant="navigation"
              onClick={() => {
                setMenuOpen(false);
                void send("Ver minhas últimas transações");
              }}
              disabled={busy}
            >
              <History />
              Transações
            </Button>
          </nav>
          <p className="nav-heading">CONVERSAS RECENTES</p>
          <div className="history">
            {threads.map((t) => (
              <Link
                key={t.id}
                to="/chat/$threadId"
                params={{ threadId: t.id }}
                onClick={() => setMenuOpen(false)}
                className={`history-link ${active?.id === t.id ? "bg-sidebar-accent" : ""}`}
                aria-current={active?.id === t.id ? "page" : undefined}
              >
                <MessageSquare size={13} className="shrink-0" />
                <span>{t.title}</span>
              </Link>
            ))}
          </div>
          <div className="sidebar-bottom">
            <Button
              variant="navigation"
              className="mb-4 w-full px-0 text-xs"
              disabled={busy}
              onClick={() => setClearOpen(true)}
            >
              <Trash2 size={16} />
              Limpar histórico
            </Button>
            {menuOpen && <div className="demo-badge mb-3">Demonstração · Dados fictícios</div>}
            <div className="flex items-center gap-2 text-[11px]">
              <span className="demo-dot" />
              Modo demonstração
            </div>
            <p className="mb-4 mt-2 text-[10px] text-sidebar-foreground/60">
              Dados de referência · 29/11/2026
            </p>
            <Button
              variant="navigation"
              className="w-full px-0 text-xs"
              onClick={() => setAboutOpen(true)}
            >
              <CircleHelp size={16} />
              Sobre esta demonstração
              <ChevronRight className="ml-auto" />
            </Button>
            <div className="mt-5 flex items-center gap-2 border-t border-sidebar-border pt-4">
              <ShieldCheck className="text-lavender" size={16} />
              <span className="text-[10px] text-sidebar-foreground/65">
                Inteligência que agrega valor.
              </span>
            </div>
          </div>
        </aside>
        <main className="workspace">
          <header className="topbar">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                className="mobile-menu"
                variant="ghost"
                size="icon"
                aria-label="Abrir menu"
                onClick={() => setMenuOpen(true)}
              >
                <Menu />
              </Button>
              <div>
                <div className="topbar-title">Converse com suas finanças</div>
                <div className="topbar-subtitle">Caellum Finance · Seu assistente, Caio</div>
              </div>
            </div>
            <div className="demo-badge">
              <ShieldCheck size={13} />
              Demonstração · Dados fictícios
            </div>
          </header>
          <div className="chat-body">
            <Conversation className="min-h-0" key={active?.id}>
              <ConversationContent className="gap-6 px-5 pb-6 pt-0 md:px-9">
                <div className="chat-width">
                  {isWelcome && (
                    <section className="welcome">
                      <div className="welcome-eyebrow">
                        <span className="demo-dot" />
                        UM OLHAR MAIS CLARO PARA SUAS FINANÇAS
                      </div>
                      <h1>
                        Seu dinheiro, <span>sem complicação.</span>
                      </h1>
                      <p>Vamos entender suas contas e gastos, uma conversa de cada vez.</p>
                      <div className="overview">
                        <article className="overview-card">
                          <div className="metric-label">
                            <Wallet size={15} />
                            Dinheiro disponível
                          </div>
                          <strong className="metric-value">{money(metrics.availableCash)}</strong>
                          <div className="metric-caption">Conta corrente + poupança</div>
                        </article>
                        <article className="overview-card">
                          <div className="metric-label">
                            <CreditCard size={15} />
                            Dívidas nos cartões
                          </div>
                          <strong className="metric-value">{money(metrics.debt)}</strong>
                          <div className="metric-caption">Não é dinheiro disponível</div>
                        </article>
                        <article className="overview-card">
                          <div className="metric-label">
                            <Landmark size={15} />
                            Contas na amostra
                          </div>
                          <strong className="metric-value">
                            04{" "}
                            <span className="text-xs font-normal text-muted-foreground">
                              contas
                            </span>
                          </strong>
                          <div className="metric-caption">Todas em dólar americano</div>
                        </article>
                      </div>
                    </section>
                  )}
                  {!active && (
                    <div className="py-14">
                      <h1 className="text-xl font-semibold">Conversa não encontrada</h1>
                      <p className="mt-3 text-sm text-muted-foreground">
                        Esta conversa não está salva neste navegador.
                      </p>
                      <Button className="mt-5" onClick={newConversation}>
                        <Plus />
                        Nova conversa
                      </Button>
                    </div>
                  )}
                  <div className={`flex flex-col gap-7 ${isWelcome ? "" : "pt-8"}`}>
                    {active?.messages.map((message, index) => {
                      const prevQuestion = active.messages
                        .slice(0, index)
                        .filter((m) => m.role === "user")
                        .at(-1)?.parts[0]?.text;
                      const reply =
                        message.reply ??
                        (message.role === "assistant" && prevQuestion
                          ? answerLocally(
                              prevQuestion,
                              active.messages
                                .slice(0, index)
                                .flatMap((m) => m.parts.map((p) => p.text)),
                            )
                          : undefined);
                      return (
                        <Message from={message.role} key={message.id} className="max-w-full">
                          {message.role === "assistant" ? (
                            <div className="assistant-row">
                              <img src={logo.url} alt="" className="caio-avatar" />
                              <div className="min-w-0 flex-1">
                                <div className="message-author">
                                  Caio
                                  <span>
                                    Assistente Caellum <span aria-hidden="true">·</span> Resposta
                                    simulada
                                  </span>
                                </div>
                                <MessageContent className="w-full overflow-visible">
                                  <div className="chat-message">
                                    {message.parts.map((part, i) => (
                                      <MessageResponse key={i}>{part.text}</MessageResponse>
                                    ))}
                                  </div>
                                  {reply && <ReplyResults reply={reply} />}
                                </MessageContent>
                                {isWelcome && (
                                  <>
                                    <div className="suggestions">
                                      {suggestions.map(({ text, Icon }) => (
                                        <Button
                                          key={text}
                                          variant="suggestion"
                                          className="suggestion"
                                          onClick={() => void send(text)}
                                          disabled={busy}
                                        >
                                          <span className="flex items-center gap-2">
                                            <Icon
                                              size={15}
                                              className="shrink-0 text-lavender-foreground"
                                            />
                                            {text}
                                          </span>
                                          <ArrowUpRight
                                            size={14}
                                            className="shrink-0 text-muted-foreground"
                                          />
                                        </Button>
                                      ))}
                                    </div>
                                    <div className="sample-note">
                                      <Info size={12} className="mt-0.5 shrink-0" />
                                      <span>
                                        Amostra de 4 contas e 5 transações fictícias da Plaid
                                        Sandbox, não o conjunto completo.
                                        <br />
                                        Referência: 29/11/2026 · Respostas simuladas a partir de
                                        dados locais.
                                      </span>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          ) : (
                            <MessageContent className="bg-primary text-primary-foreground">
                              <div className="chat-message whitespace-pre-wrap">
                                {message.parts.map((p) => p.text).join("")}
                              </div>
                            </MessageContent>
                          )}
                        </Message>
                      );
                    })}
                    {busy && (
                      <div className="assistant-row" role="status">
                        <img src={logo.url} alt="" className="caio-avatar" />
                        <div>
                          <div className="message-author">Caio</div>
                          <Shimmer className="text-xs">Consultando a amostra…</Shimmer>
                        </div>
                      </div>
                    )}
                    {(error || storageError) && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-md border border-destructive/20 p-3 text-xs text-destructive"
                      >
                        <Info size={15} className="shrink-0" />
                        {error || storageError}
                      </div>
                    )}
                  </div>
                </div>
              </ConversationContent>
              <ConversationScrollButton aria-label="Ir para mensagens recentes" />
            </Conversation>
            <div className="composer-band">
              <div className="chat-width">
                <PromptInput className="composer" maxFiles={0} onSubmit={({ text }) => send(text)}>
                  <PromptInputTextarea
                    aria-label="Mensagem para Caio"
                    placeholder="O que você gostaria de saber sobre suas finanças?"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    ref={textarea}
                    autoFocus
                    maxLength={2000}
                  />
                  <PromptInputFooter className="composer-footer">
                    <span>
                      <LockKeyhole size={11} />
                      Somente consultas · Modo demonstração
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <PromptInputSubmit
                          aria-label="Enviar mensagem"
                          title="Enviar mensagem"
                          className="composer-submit"
                          status={busy ? "submitted" : "ready"}
                          disabled={busy || !input.trim()}
                        >
                          {busy ? undefined : <ArrowUp size={18} />}
                        </PromptInputSubmit>
                      </TooltipTrigger>
                      <TooltipContent>Enviar mensagem</TooltipContent>
                    </Tooltip>
                  </PromptInputFooter>
                </PromptInput>
                <p className="composer-disclaimer">
                  Caio usa apenas a amostra local. Sem conexão com APIs ou operações bancárias.
                </p>
              </div>
            </div>
          </div>
        </main>
        <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
          <AlertDialogContent className="w-[calc(100%-32px)] max-w-md rounded-lg">
            <div className="demo-badge w-fit">Demonstração · Dados fictícios</div>
            <AlertDialogTitle>Limpar histórico</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza? Isso apaga todas as conversas desta demonstração
            </AlertDialogDescription>
            <p className="text-xs text-muted-foreground">
              Somente as conversas salvas neste navegador serão apagadas. A amostra financeira e os
              demais dados do navegador serão preservados.
            </p>
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
            <AlertDialogFooter className="gap-2">
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <Button variant="destructive" onClick={confirmClearHistory}>
                <Trash2 />
                Confirmar
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
          <DialogContent className="max-w-md">
            <DialogTitle>Sobre a demonstração</DialogTitle>
            <DialogDescription>
              Caellum Finance é uma marca fictícia. Inteligência que agrega valor.
            </DialogDescription>
            <div className="space-y-4 text-sm leading-relaxed">
              <p>
                <strong>Demonstração · Dados fictícios</strong>
                <br />4 contas e 5 transações de exemplo da Plaid Sandbox. Referência: 29/11/2026.
              </p>
              <p>
                Caio oferece respostas simuladas a partir dessa amostra local. Nenhuma API ou modelo
                de IA é consultado. O histórico fica neste navegador.
              </p>
              <p>
                Não realizamos pagamentos, transferências nem contratação de crédito. Os valores
                permanecem em USD.
              </p>
              <div className="border-t border-border pt-4">
                <strong>Próxima etapa</strong>
                <p className="mt-2 text-muted-foreground">
                  Integrar consultas à Plaid Sandbox com credenciais protegidas no servidor, usando
                  /accounts/get e /transactions/get. Essa integração ainda não foi implementada.
                </p>
              </div>
            </div>
            <Button variant="secondary" onClick={() => setAboutOpen(false)}>
              <Check />
              Entendi
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
