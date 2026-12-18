'use client';

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/components/icons';
import {
  chat,
  matchText,
  summaryText,
  whatsappText,
  type ChatAnswers,
  type ChatTopic,
  type TopicId,
} from '@/content/chat';
import { whatsappHref } from '@/content/site';

/**
 * Chat de atendimento com fluxo pré-definido. Não usa servidor e não guarda nada:
 * a conversa e as respostas ficam só na memória da página e servem apenas para montar o
 * resumo e a mensagem do WhatsApp (LGPD).
 */

type Action =
  | { type: 'menu' }
  | { type: 'topic'; topic: TopicId }
  | { type: 'equipment'; value: string }
  | { type: 'problem'; value: string }
  | { type: 'problemOther' }
  | { type: 'faq' }
  | { type: 'answer'; index: number }
  | { type: 'request' }
  | { type: 'track' }
  | { type: 'continueWhatsapp' }
  | { type: 'whatsapp' };

interface Option {
  label: string;
  action: Action;
  /** Destaca o próximo passo recomendado. */
  primary?: boolean;
}

interface Message {
  id: number;
  from: 'bot' | 'user';
  text: string;
}

/** Respostas da conversa atual. Só em memória; montam o resumo e a mensagem do WhatsApp. */
interface Draft {
  topic: ChatTopic | null;
  equipment: string;
  problem: string;
}

const TEASER_KEY = 'conectae-chat-teaser';
const emptyDraft: Draft = { topic: null, equipment: '', problem: '' };
const topicById = (id: TopicId) => chat.topics.find((topic) => topic.id === id)!;
const hasWhatsapp = () => whatsappHref() !== null;
const back: Option = { label: chat.labels.back, action: { type: 'menu' } };

function menuOptions(): Option[] {
  const options: Option[] = [
    ...chat.topics.map((topic) => ({
      label: topic.label,
      action: { type: 'topic', topic: topic.id } as Action,
    })),
    { label: chat.track.label, action: { type: 'track' } },
  ];
  if (hasWhatsapp()) options.push({ label: chat.labels.whatsapp, action: { type: 'whatsapp' } });
  return options;
}

const equipmentOptions = (topic: ChatTopic): Option[] => [
  ...(topic.equipment ?? chat.equipment.options).map((value) => ({
    label: value,
    action: { type: 'equipment', value } as Action,
  })),
  back,
];

const problemOptions = (topic: ChatTopic): Option[] => [
  ...topic.problems.map((value) => ({
    label: value,
    action: { type: 'problem', value } as Action,
  })),
  { label: chat.problem.other, action: { type: 'problemOther' } },
  back,
];

/** Fim do fluxo: WhatsApp (se configurado), pedido pelo site, dúvidas e recomeçar. */
function finalOptions(): Option[] {
  const options: Option[] = [];
  const whatsapp = hasWhatsapp();
  if (whatsapp)
    options.push({
      label: chat.labels.continueWhatsapp,
      action: { type: 'continueWhatsapp' },
      primary: true,
    });
  options.push(
    { label: chat.labels.request, action: { type: 'request' }, primary: !whatsapp },
    { label: chat.labels.question, action: { type: 'faq' } },
    { label: chat.labels.restart, action: { type: 'menu' } },
  );
  return options;
}

/** Respostas completas, ou null se a conversa ainda não chegou ao fim. */
function completeOf({ topic, equipment, problem }: Draft): ChatAnswers | null {
  return topic && equipment && problem ? { topic, equipment, problem } : null;
}

const orderHref = (service: string) => `/cliente/pedidos/novo?servico=${service}`;

export function ChatWidget() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [options, setOptions] = useState<Option[]>([]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  /** true quando o próximo texto digitado é a descrição do problema. */
  const [awaitingProblem, setAwaitingProblem] = useState(false);
  const answers = useRef<Draft>(emptyDraft);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);
  const started = useRef(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLOListElement>(null);

  const push = useCallback((from: Message['from'], text: string) => {
    setMessages((list) => [...list, { id: nextId.current++, from, text }]);
  }, []);

  /** Mostra "digitando..." e depois cada mensagem do bot; ao fim, as opções e `then`. */
  const say = useCallback(
    (texts: string[], nextOptions: Option[], then?: () => void) => {
      setOptions([]);
      let delay = 0;
      texts.forEach((text, index) => {
        timers.current.push(window.setTimeout(() => setTyping(true), delay));
        delay += chat.typingMs;
        timers.current.push(
          window.setTimeout(() => {
            setTyping(false);
            push('bot', text);
            if (index === texts.length - 1) {
              setOptions(nextOptions);
              then?.();
            }
          }, delay),
        );
        delay += 150;
      });
    },
    [push],
  );

  const go = useCallback(
    (href: string) => {
      timers.current.push(window.setTimeout(() => router.push(href), 900));
    },
    [router],
  );

  const finish = useCallback(() => {
    const done = completeOf(answers.current);
    if (!done) return say([chat.menuAgain], menuOptions());
    const next = hasWhatsapp() ? chat.summary.withWhatsapp : chat.summary.withoutWhatsapp;
    say([summaryText(done), next], finalOptions());
  }, [say]);

  const run = useCallback(
    (action: Action) => {
      setAwaitingProblem(false);
      const topic = answers.current.topic;
      switch (action.type) {
        case 'menu':
          answers.current = emptyDraft;
          return say([chat.menuAgain], menuOptions());
        case 'topic': {
          const chosen = topicById(action.topic);
          answers.current = { ...emptyDraft, topic: chosen };
          return say([chosen.intro, chat.equipment.question], equipmentOptions(chosen));
        }
        case 'equipment':
          answers.current = { ...answers.current, equipment: action.value };
          if (!topic) return finish();
          // Sem respostas prontas para este serviço: pede direto a descrição.
          if (topic.problems.length === 0)
            return say([chat.problem.askText], [back], () => setAwaitingProblem(true));
          return say([chat.problem.question], problemOptions(topic));
        case 'problem':
          answers.current = { ...answers.current, problem: action.value };
          return finish();
        case 'problemOther':
          return say([chat.problem.askText], [back], () => setAwaitingProblem(true));
        case 'faq':
          if (!topic) return say([chat.menuAgain], menuOptions());
          return say(
            [chat.faqPrompt],
            [
              ...topic.faq.map((item, index) => ({
                label: item.question,
                action: { type: 'answer', index } as Action,
              })),
              back,
            ],
          );
        case 'answer': {
          const answer = topic?.faq[action.index]?.answer ?? '';
          return say(
            [answer, chat.afterAnswer],
            completeOf(answers.current) ? finalOptions() : menuOptions(),
          );
        }
        case 'request':
          return say([chat.redirecting], [], () => go(orderHref(topic?.service ?? 'diagnostico')));
        case 'track':
          return say([chat.track.reply], [], () => go(chat.track.href));
        case 'continueWhatsapp':
        case 'whatsapp': {
          const done = action.type === 'continueWhatsapp' ? completeOf(answers.current) : null;
          const href = done ? whatsappHref(whatsappText(done)) : whatsappHref();
          if (href) window.open(href, '_blank', 'noopener,noreferrer');
          return say([chat.afterAnswer], done ? finalOptions() : menuOptions());
        }
      }
    },
    [finish, go, say],
  );

  const choose = (option: Option) => {
    push('user', option.label);
    run(option.action);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || typing) return;
    setDraft('');
    push('user', text);
    if (awaitingProblem) {
      setAwaitingProblem(false);
      answers.current = { ...answers.current, problem: text };
      return finish();
    }
    const match = matchText(text);
    if (!match) return say([chat.notUnderstood], menuOptions());
    if (match.kind === 'topic') return run({ type: 'topic', topic: match.topic.id });
    return run({ type: 'track' });
  };

  /** Abre o chat; na primeira vez, cumprimenta e mostra o menu. */
  const openChat = () => {
    setOpen(true);
    setTeaser(false);
    if (!started.current) {
      started.current = true;
      say([chat.greeting], menuOptions());
    }
  };

  const close = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  // Balão "Precisa de ajuda?": uma vez por visita, alguns segundos depois de abrir a página.
  useEffect(() => {
    if (sessionStorage.getItem(TEASER_KEY)) return;
    const timer = window.setTimeout(() => {
      sessionStorage.setItem(TEASER_KEY, '1');
      setTeaser(true);
    }, chat.teaserDelay * 1000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (open || awaitingProblem) inputRef.current?.focus();
  }, [open, awaitingProblem]);

  // Esc fecha; no celular (tela cheia) a página de trás não rola.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    const small = window.matchMedia('(max-width: 639px)').matches;
    if (small) document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open, close]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, typing, options]);

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  return (
    <div className="theme-dark">
      <AnimatePresence>
        {teaser && !open && (
          <m.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed right-22 bottom-7 z-40 flex items-center gap-1 rounded-2xl rounded-br-sm border border-white/15 bg-[#1a1230] py-1.5 pr-1.5 pl-4 text-sm font-medium text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.7)]"
          >
            <button type="button" onClick={openChat} className="py-1">
              {chat.teaser}
            </button>
            <button
              type="button"
              onClick={() => setTeaser(false)}
              className="grid size-7 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
            >
              <Icon name="close" className="size-4" />
              <span className="sr-only">Dispensar aviso</span>
            </button>
          </m.div>
        )}
      </AnimatePresence>

      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? close() : openChat())}
        aria-expanded={open}
        aria-controls="chat-atendimento"
        aria-label={open ? chat.closeLabel : chat.launcherLabel}
        className="fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-linear-to-br from-[#7c3aed] to-[#c026d3] text-white shadow-[0_12px_30px_-6px_rgb(124_58_237/0.8)] transition-transform motion-safe:hover:scale-105"
      >
        <Icon name={open ? 'close' : 'chat'} className="size-7" />
      </button>

      <AnimatePresence>
        {open && (
          <m.section
            id="chat-atendimento"
            role="dialog"
            aria-label={`Chat de atendimento ${chat.name}`}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#0d0a1a] text-white sm:inset-auto sm:right-5 sm:bottom-24 sm:h-[min(36rem,calc(100svh-8rem))] sm:w-[24rem] sm:rounded-2xl sm:border sm:border-white/12 sm:shadow-[0_30px_80px_-20px_rgb(124_58_237/0.6)]"
          >
            <header className="flex items-center gap-3 border-b border-white/10 bg-linear-to-r from-[#2a0f5c] to-[#3b0a45] px-4 py-3">
              <span
                aria-hidden
                className="grid size-10 place-items-center rounded-full bg-sun font-display text-lg font-extrabold text-[#12261f]"
              >
                ê
              </span>
              <div className="flex-1">
                <p className="font-display font-bold">{chat.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-white/75">
                  <span aria-hidden className="size-2 rounded-full bg-emerald-400" />
                  {chat.status}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                className="grid size-10 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
              >
                <Icon name="close" className="size-5" />
                <span className="sr-only">{chat.closeLabel}</span>
              </button>
            </header>

            <ol
              ref={logRef}
              role="log"
              aria-live="polite"
              aria-label="Mensagens"
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((message) => (
                <m.li
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <span className="sr-only">
                    {message.from === 'user' ? 'Você:' : `${chat.name}:`}
                  </span>
                  <p
                    className={`max-w-[85%] rounded-2xl px-3.5 whitespace-pre-line py-2.5 text-[0.95rem] leading-snug ${
                      message.from === 'user'
                        ? 'rounded-br-sm bg-[#7c3aed] text-white'
                        : 'rounded-bl-sm border border-white/10 bg-white/[0.06] text-white/95'
                    }`}
                  >
                    {message.text}
                  </p>
                </m.li>
              ))}
              {typing && (
                <li className="flex justify-start">
                  <span className="sr-only">{chat.name} está digitando</span>
                  <span
                    aria-hidden
                    className="flex gap-1 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-3.5 py-3.5"
                  >
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        style={{ animationDelay: `${delay}ms` }}
                        className="size-1.5 rounded-full bg-[#c4b5fd] motion-safe:animate-bounce"
                      />
                    ))}
                  </span>
                </li>
              )}
              {options.length > 0 && !typing && (
                <li>
                  <ul aria-label="Opções" className="flex flex-wrap gap-2 pt-1">
                    {options.map((option, index) => (
                      <m.li
                        key={option.label}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, delay: index * 0.04 }}
                      >
                        <button
                          type="button"
                          onClick={() => choose(option)}
                          className={`min-h-10 rounded-full px-3.5 py-1.5 text-left text-sm font-medium transition-colors ${
                            option.primary
                              ? 'bg-linear-to-r from-[#7c3aed] to-[#c026d3] font-semibold text-white hover:brightness-110'
                              : 'border border-[#a78bfa]/50 text-[#e9e3ff] hover:border-[#c4b5fd] hover:bg-[#7c3aed]/25'
                          }`}
                        >
                          {option.label}
                        </button>
                      </m.li>
                    ))}
                  </ul>
                </li>
              )}
            </ol>

            <form onSubmit={submit} className="border-t border-white/10 p-3">
              <div className="flex gap-2">
                <label htmlFor="chat-input" className="sr-only">
                  {chat.inputLabel}
                </label>
                <input
                  ref={inputRef}
                  id="chat-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={awaitingProblem ? chat.problem.placeholder : chat.inputPlaceholder}
                  autoComplete="off"
                  maxLength={200}
                  className="h-11 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 text-white placeholder:text-white/40 focus:border-[#a78bfa] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={typing || !draft.trim()}
                  className="grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-r from-[#7c3aed] to-[#c026d3] text-white disabled:opacity-50"
                >
                  <Icon name="arrowRight" className="size-5" />
                  <span className="sr-only">{chat.sendLabel}</span>
                </button>
              </div>
              <p className="mt-2 text-center text-xs text-white/50">{chat.privacyNote}</p>
            </form>
          </m.section>
        )}
      </AnimatePresence>
    </div>
  );
}
