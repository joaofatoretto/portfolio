import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { caseBySlug, caseNumber } from '../content/cases';
import { caseChips, type Block, type CaseStudy as Case } from '../content/cases/types';
import { caseTitle } from '../content/seo';
import { fmt, useCopy, useLocalize } from '../i18n/copy';
import { openCase } from '../lib/locked';
import { FINE_POINTER, REDUCE } from '../lib/motion';
import { R } from '../lib/reveal';
import { TL, type TVApi } from '../lib/tv';
import { Contact } from '../components/Contact';
import { ArrowIcon, LockIcon } from '../components/Icons';
import { PrototypeEmbed } from '../components/PrototypeEmbed';
import { Rich } from '../components/Rich';
import { Screen } from '../components/Screen';
import { NotFound } from './NotFound';

export const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\*\*|_|\[|\]\([^)]*\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pad = (n: number) => String(n).padStart(2, '0');
/** A paragraph that is one quoted sentence becomes a pull quote. */
const isQuote = (t: string) => /^["“].+["”]$/.test(t.trim());

function BlockView({ b }: { b: Block }) {
  const { ui } = useCopy();
  switch (b.type) {
    case 'h2': return <R kind="wipe"><h2 className="h-2" id={slugify(b.text)} tabIndex={-1}><Rich text={b.text} /></h2></R>;
    case 'h3': return <R as="h3" className="h-3"><Rich text={b.text} /></R>;
    case 'p': return isQuote(b.text)
      ? <R as="blockquote" kind="wipe" className="pull"><p><Rich text={b.text.trim().replace(/^["“]|["”]$/g, '')} /></p></R>
      : <R as="p"><Rich text={b.text} /></R>;
    case 'ul': case 'ol': {
      const L = b.type;
      return <R as={L} className="list">{b.items.map((t, i) => <li key={i}><Rich text={t} /></li>)}</R>;
    }
    case 'img': return (
      <R as="figure" className="figure">
        <a className="figure-frame stage" href={b.src} target="_blank" rel="noopener noreferrer" aria-label={fmt(ui.case.open, { alt: b.alt })}>
          <img src={b.src} alt={b.alt} width={b.w ?? undefined} height={b.h ?? undefined} loading="lazy" decoding="async" />
        </a>
        {b.caption && <figcaption className="caption">{b.caption}</figcaption>}
      </R>
    );
    case 'embed': return <R><PrototypeEmbed src={b.src} label={b.label} tall={b.tall} /></R>;
  }
}

function Toc({ items }: { items: { id: string; text: string }[] }) {
  const { ui } = useCopy();
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-20% 0px -70% 0px' });
    items.forEach(t => { const el = document.getElementById(t.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [items]);
  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
    history.replaceState(history.state, '', `#${id}`);
  };
  return (
    <nav className="toc" aria-label={ui.case.toc}>
      <span className="label">{ui.case.tocLabel}</span>
      <ol>
        {items.map((t, i) => (
          <li key={t.id}>
            <a href={`#${t.id}`} onClick={e => jump(e, t.id)} aria-current={active === t.id ? 'true' : undefined}>
              <span className="caption">{pad(i + 1)}</span><Rich text={t.text} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function NextCase({ c, n }: { c: Case; n: number }) {
  const { ui } = useCopy(), localize = useLocalize();
  const screen = useRef<TVApi | null>(null);
  const flick = () => { const s = screen.current; if (FINE_POINTER && s && s.tuned && !s.busy()) s.play(TL.flick); };
  return (
    <R as="section" className="next-case-wrap" aria-label={ui.case.next}>
      <a className="next-case" href={localize(`/work/${c.slug}`)} onMouseEnter={flick} onFocus={flick}>
        <div className="next-text">
          <span className="label">{fmt(ui.case.nextLabel, { n })}</span>
          <span className="h-1 next-title">{c.title}</span>
          <span className="muted">{c.client} · <b>{c.result}</b></span>
          <span className="arrow" aria-hidden="true"><ArrowIcon /></span>
        </div>
        <Screen className="next-thumb" image={c.card} channel={`CH 02·${n}`} client={c.client} n={n} apiOut={screen} />
      </a>
    </R>
  );
}

/** `gate`: shown in place of the summary and the body (the password form of a protected case). */
function CaseStudyPage({ c, gate }: { c: Case; gate?: ReactNode }) {
  const { ui, cases } = useCopy(), localize = useLocalize();
  const n = caseNumber(c, cases);
  const next = cases[n % cases.length];
  const toc = c.body.flatMap(b => (b.type === 'h2' ? [{ id: slugify(b.text), text: b.text }] : []));
  useEffect(() => { document.title = caseTitle(c); }, [c]);
  const facts: [string, string][] = [[ui.case.company, c.meta.company], [ui.case.year, c.meta.year], [ui.case.role, c.meta.role], [ui.case.team, c.meta.team]];

  return (
    <main className="case-page">
      <div className="page">
        <header className="case-hero stage" id="top">
          <div className="case-hero-inner">
            <div className="case-hero-top">
              <a className="back" href={localize('/#work')}><ArrowIcon dir="left" /> {ui.case.all}</a>
              <span className="osd case-ch" aria-hidden="true">CH 02·{n}</span>
            </div>
            <span className="label">{fmt(ui.case.study, { n: pad(n), client: c.client })}</span>
            <h1 className="display-m" data-focus tabIndex={-1}>{c.title}</h1>
            <p className="body-l case-sub">{c.subtitle}</p>
            <dl className="case-facts">
              {facts.map(([k, v]) => <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
          <Screen className="case-cover" image={c.cover} channel={`CH 02·${n}`} client={c.client} n={n} eager threshold={0.05} />
        </header>

        {gate ?? <>
          <section className="case-brief" aria-label={ui.case.summary}>
            <R className="brief-item"><span className="label">{ui.case.problem}</span><p className="brief-text">{c.problem}</p></R>
            <R className="brief-item" d={120}><span className="label">{ui.case.result}</span><p className="brief-text">{c.outcome}</p></R>
            <R className="brief-tags" d={200}>{caseChips(c, ui).map(t => <span className="tag" key={t}>{t}</span>)}</R>
          </section>

          <div className={`case-body${toc.length > 1 ? '' : ' no-toc'}`}>
            {toc.length > 1 && <Toc items={toc} />}
            <article className="prose">{c.body.map((b, i) => <BlockView key={i} b={b} />)}</article>
          </div>
        </>}

        <NextCase c={next} n={caseNumber(next, cases)} />
        <Contact />
      </div>
    </main>
  );
}

/** Where a password that worked is kept for the visit, so the other language and a reload open without asking again. */
export const PASS_KEY = 'case-pass';
const remembered = () => { try { return sessionStorage.getItem(PASS_KEY); } catch { return null; } };
const remember = (p: string) => { try { sessionStorage.setItem(PASS_KEY, p); } catch { /* private mode: ask again next time */ } };

type LockStatus = 'idle' | 'busy' | 'wrong';

/** The words and the password form of a protected case. It appears twice: in the full-screen dialog a visitor meets
 *  first, and in the box on the page for anyone who went on without the password. */
function LockPrompt({ id, value, status, onChange, onSubmit, focus, children }: {
  id: string; value: string; status: LockStatus; onChange: (v: string) => void; onSubmit: (e: FormEvent) => void; focus?: boolean; children?: ReactNode;
}) {
  const t = useCopy().ui.case;
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focus) input.current?.focus({ preventScroll: true }); }, [focus]);
  return (
    <>
      <span className="case-lock-icon" aria-hidden="true"><LockIcon size={28} /></span>
      <h2 className="h-2" id={`${id}-h`}>{t.lockedTitle}</h2>
      <p className="muted">{t.lockedText}</p>
      <form className="case-lock-form" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor={`${id}-p`}>{t.password}</label>
          <input ref={input} id={`${id}-p`} type="password" name="password" autoComplete="off" value={value} onChange={e => onChange(e.target.value)}
            aria-invalid={status === 'wrong' || undefined} aria-describedby={status === 'wrong' ? `${id}-e` : undefined} />
          {status === 'wrong' && <span className="field-err" id={`${id}-e`} role="alert">{t.wrong}</span>}
        </div>
        <button className="btn primary" type="submit" disabled={status === 'busy'}>{status === 'busy' ? t.unlocking : t.unlock}</button>
      </form>
      {children}
    </>
  );
}

/** A password-protected case. A visitor first meets a full-screen dialog asking for the password. The right password
 *  decrypts the text and the images in the browser (src/lib/locked.ts) and the page becomes the full case; "continue
 *  without it" shows the public hero and the same form in a box. Either way the page mounts only after the choice,
 *  so its opening animation plays when the reader can see it. Without JavaScript, the page is the hero and the box. */
function LockedCase({ c }: { c: Case & { locked: { src: string } } }) {
  const { ui, cases } = useCopy(), t = ui.case, localize = useLocalize();
  const [open, setOpen] = useState<Case | null>(null);
  const [asking, setAsking] = useState(false);
  const [status, setStatus] = useState<LockStatus>('idle');
  const [value, setValue] = useState('');
  const id = useId();
  const dialog = useRef<HTMLDivElement>(null);

  const unlock = async (password: string, quiet = false) => {
    setStatus('busy');
    try {
      const load = async (src: string) => {
        const r = await fetch(src);
        if (!r.ok) throw new Error(`${src}: ${r.status}`);
        return new Uint8Array(await r.arrayBuffer());
      };
      const content = await openCase<Block[]>(password, c.locked.src, load, b => URL.createObjectURL(new Blob([new Uint8Array(b)], { type: 'image/webp' })));
      remember(password);
      setOpen({ ...c, ...content });
      setAsking(false);
    } catch {
      setStatus(quiet ? 'idle' : 'wrong');
      if (quiet) setAsking(true);
    }
  };
  // on arrival: a password that worked earlier in this visit opens the case; otherwise ask for it
  useEffect(() => { const p = remembered(); if (p) void unlock(p, true); else setAsking(true); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // while the dialog is up: the page behind doesn't scroll, Escape goes on without the password, Tab stays inside
  useEffect(() => {
    if (!asking) return;
    const root = document.documentElement, was = root.style.overflow;
    root.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setAsking(false); return; }
      if (e.key !== 'Tab' || !dialog.current) return;
      const stops = [...dialog.current.querySelectorAll<HTMLElement>('a, input, button:not(:disabled)')];
      const first = stops[0], last = stops[stops.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || !dialog.current.contains(at))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !dialog.current.contains(at))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { root.style.overflow = was; document.removeEventListener('keydown', onKey); };
  }, [asking]);

  const submit = (e: FormEvent) => { e.preventDefault(); if (value && status !== 'busy') void unlock(value); };
  const change = (v: string) => { setValue(v); if (status === 'wrong') setStatus('idle'); };

  if (open) return <CaseStudyPage key="open" c={open} />;
  return (
    <>
      {/* a new key once the dialog closes: the page mounts again, so the cover tunes in in front of the reader */}
      <CaseStudyPage key={asking ? 'behind' : 'page'} c={c} gate={
        <section className="case-lock" aria-labelledby={`${id}-h`}>
          <div className="case-lock-box">
            {!asking && <LockPrompt id={id} value={value} status={status} onChange={change} onSubmit={submit} />}
          </div>
        </section>
      } />
      {asking && (
        <div className="case-lock-modal stage" role="dialog" aria-modal="true" aria-labelledby={`${id}-m-h`} ref={dialog}>
          <div className="case-lock-col">
          <a className="btn ghost case-lock-back" href={localize('/#work')}><ArrowIcon dir="left" /> {t.all}</a>
          <div className="case-lock-box">
            <span className="label">{fmt(t.study, { n: pad(caseNumber(c, cases)), client: c.client })}</span>
            <LockPrompt id={`${id}-m`} value={value} status={status} onChange={change} onSubmit={submit} focus>
              <button className="case-lock-skip" type="button" onClick={() => setAsking(false)}>{t.lockedSkip}</button>
            </LockPrompt>
          </div>
          </div>
        </div>
      )}
    </>
  );
}

export function CaseStudy() {
  const { slug } = useParams();
  const { cases } = useCopy();
  const c = caseBySlug(slug, cases);
  if (!c) return <NotFound />;
  return c.locked ? <LockedCase key={c.slug} c={{ ...c, locked: c.locked }} /> : <CaseStudyPage key={c.slug} c={c} />;
}
