"use client";

/* External GitHub stat cards are third-party SVG endpoints and intentionally bypass image optimization. */
/* eslint-disable @next/next/no-img-element */

import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Boxes,
  Braces,
  Check,
  ChevronDown,
  Cloud,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Github,
  Layers3,
  Linkedin,
  Menu,
  Moon,
  Server,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { GitHubPortfolioData, PortfolioProject } from "@/lib/github";

const links = {
  github: "https://github.com/jainelsantana",
  linkedin: "https://www.linkedin.com/in/jainelsantana/",
};

const navigation = [
  ["Sobre", "#sobre"],
  ["Stack", "#stack"],
  ["Projetos", "#projetos"],
  ["Experiência", "#experiencia"],
] as const;

const stackGroups = [
  {
    label: "Frontend",
    number: "01",
    icon: Braces,
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    label: "Backend",
    number: "02",
    icon: Server,
    technologies: ["Node.js", "FastAPI", "NestJS", "Express"],
  },
  {
    label: "Dados",
    number: "03",
    icon: Database,
    technologies: ["PostgreSQL", "MySQL", "MongoDB", "Prisma"],
  },
  {
    label: "Infra & fluxo",
    number: "04",
    icon: Cloud,
    technologies: ["Docker", "Linux", "Git", "GitHub"],
  },
];

const expertise = [
  {
    icon: Layers3,
    title: "Produto & interface",
    text: "Experiências responsivas, acessíveis e construídas para reduzir atrito de verdade.",
  },
  {
    icon: Terminal,
    title: "APIs & arquitetura",
    text: "Serviços bem definidos, integrações previsíveis e estruturas preparadas para evoluir.",
  },
  {
    icon: Boxes,
    title: "Entrega ponta a ponta",
    text: "Do entendimento do problema à operação, com clareza técnica em cada decisão.",
  },
];

const publicTimeline = [
  {
    date: "2026 / AGORA",
    title: "Produtos full stack em evolução",
    text: "FeedRH, ConvertOFX e Catálogo ORA traduzem problemas operacionais em fluxos digitais completos, do banco à interface.",
  },
  {
    date: "2020 / ORIGEM PÚBLICA",
    title: "Código aberto como registro de aprendizado",
    text: "Início da presença pública no GitHub, reunindo estudos, experimentos e projetos que documentam evolução contínua.",
  },
];

const monthNames = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

function formatDate(value?: string) {
  if (!value) return "Código público";
  const [year, month] = value.slice(0, 10).split("-").map(Number);
  return `Atualizado em ${monthNames[month - 1]} ${year}`;
}

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reducedMotion = useReducedMotion();

  return (
    <m.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}

function SectionHeading({
  index,
  label,
  title,
  description,
}: {
  index: string;
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <div className="section-kicker">
        <span>{index}</span>
        <span>{label}</span>
      </div>
      <div className="section-heading__content">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
    </div>
  );
}

function ProjectCard({ project, index }: { project: PortfolioProject; index: number }) {
  const reducedMotion = useReducedMotion();

  return (
    <m.article
      className={`project-card ${index === 0 ? "project-card--featured" : ""}`}
      whileHover={reducedMotion ? undefined : { y: -5, rotate: index % 2 ? -0.35 : 0.35 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="project-card__topline">
        <span>PRJ / {String(index + 1).padStart(2, "0")}</span>
        <span className="live-label">
          <span className="status-dot" /> {project.featured ? "DESTAQUE" : "GITHUB"}
        </span>
      </div>
      <div className="project-card__body">
        <p className="project-card__language">{project.language ?? "Software"}</p>
        <h3>{project.displayName}</h3>
        <p>{project.description}</p>
      </div>
      <ul className="chip-list" aria-label={`Tecnologias de ${project.displayName}`}>
        {project.technologies.slice(0, 5).map((technology) => (
          <li key={technology}>{technology}</li>
        ))}
      </ul>
      <div className="project-card__footer">
        <span>{formatDate(project.pushedAt)}</span>
        <span>{project.stars} ★</span>
      </div>
      <div className="project-card__actions">
        {project.homepage ? (
          <a href={project.homepage} target="_blank" rel="noopener noreferrer">
            Ver projeto <ExternalLink aria-hidden="true" size={16} />
          </a>
        ) : null}
        <a href={project.htmlUrl} target="_blank" rel="noopener noreferrer">
          Código <Github aria-hidden="true" size={16} />
        </a>
      </div>
    </m.article>
  );
}

function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [messageReady, setMessageReady] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const nextErrors: Record<string, string> = {};

    if (name.length < 2) nextErrors.name = "Informe seu nome.";
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = "Informe um e-mail válido.";
    if (message.length < 12) nextErrors.message = "Conte um pouco mais sobre o desafio.";

    setErrors(nextErrors);
    setMessageReady(false);

    if (Object.keys(nextErrors).length) {
      setStatus("Revise os campos indicados.");
      return;
    }

    const preparedMessage = `Olá, Jainel!\n\nMeu nome é ${name} (${email}).\n\n${message}`;

    try {
      await navigator.clipboard.writeText(preparedMessage);
      setStatus("Mensagem copiada. Agora é só colar na conversa do LinkedIn.");
    } catch {
      setStatus("Mensagem preparada. Abra o LinkedIn para continuar a conversa.");
    }

    setMessageReady(true);
  }

  return (
    <form className="contact-form" noValidate onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="name">Nome</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            placeholder="Como devo chamar você?"
          />
          {errors.name ? <span id="name-error">{errors.name}</span> : null}
        </div>
        <div className="field">
          <label htmlFor="email">Seu e-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            placeholder="voce@empresa.com"
          />
          {errors.email ? <span id="email-error">{errors.email}</span> : null}
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">Mensagem</label>
        <textarea
          id="message"
          name="message"
          rows={6}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          placeholder="Contexto, desafio e onde você quer chegar."
        />
        {errors.message ? <span id="message-error">{errors.message}</span> : null}
      </div>
      <div className="contact-form__footer">
        <Button type="submit" className="contact-submit">
          Copiar mensagem <Copy aria-hidden="true" size={18} />
        </Button>
        <p aria-live="polite">{status}</p>
        {messageReady ? (
          <a className="text-link" href={links.linkedin} target="_blank" rel="noopener noreferrer">
            Abrir LinkedIn <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        ) : null}
      </div>
    </form>
  );
}

function CursorDetail() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    const move = (event: PointerEvent) => {
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursor.dataset.visible = "true";
    };
    const leave = () => {
      cursor.dataset.visible = "false";
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);

  return <div ref={cursorRef} className="cursor-detail" aria-hidden="true" />;
}

export function Portfolio({ github }: { github: GitHubPortfolioData }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const reducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 130, damping: 24, mass: 0.25 });
  const heroOffset = useTransform(scrollYProgress, [0, 0.22], [0, reducedMotion ? 0 : 28]);

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const frame = window.requestAnimationFrame(() => setTheme(current));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("jainel-theme", nextTheme);
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <m.div className="reading-progress" style={{ scaleX: progress }} />
      <CursorDetail />

      <div className="availability-bar">
        <div className="shell availability-bar__inner">
          <span>
            <span className="status-dot status-dot--dark" /> DISPONÍVEL PARA PROJETOS E OPORTUNIDADES
          </span>
          <span>BRASIL / REMOTO — {new Date().getFullYear()}</span>
        </div>
      </div>

      <header className="site-header">
        <div className="shell site-header__inner">
          <a className="wordmark" href="#topo" aria-label="Jainel Santana — início">
            JS<span>/</span>
          </a>
          <nav className="desktop-nav" aria-label="Navegação principal">
            {navigation.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button className="icon-button" type="button" onClick={toggleTheme} aria-label={`Ativar modo ${theme === "dark" ? "claro" : "escuro"}`}>
              {theme === "dark" ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
            </button>
            <a className="header-cta" href="#contato">
              Vamos conversar <ArrowUpRight aria-hidden="true" size={16} />
            </a>
            <button
              type="button"
              className="menu-button"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((current) => !current)}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
        <div id="mobile-menu" className={`mobile-menu ${menuOpen ? "mobile-menu--open" : ""}`}>
          {navigation.map(([label, href], index) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>
              <span>0{index + 1}</span> {label}
            </a>
          ))}
          <a href="#contato" onClick={() => setMenuOpen(false)}>
            <span>05</span> Contato
          </a>
        </div>
      </header>

      <main id="conteudo">
        <section id="topo" ref={heroRef} className="hero" aria-labelledby="hero-title">
          <div className="hero-grid" aria-hidden="true" />
          <div className="shell hero__inner">
            <div className="hero__copy">
              <m.p
                className="eyebrow"
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
              >
                <span>JAINEL SANTANA</span> — DESENVOLVEDOR FULL STACK
              </m.p>
              <m.h1
                id="hero-title"
                initial={reducedMotion ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                Transformo complexidade em <em>software claro</em>, robusto e escalável.
              </m.h1>
              <m.p
                className="hero__description"
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
              >
                Projeto e construo experiências web, APIs e sistemas de ponta a ponta — da arquitetura à interface.
              </m.p>
              <m.div
                className="hero__actions"
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28 }}
              >
                <m.a className="button button--primary" href="#projetos" whileHover={reducedMotion ? undefined : { x: 3, y: -3 }} whileTap={{ scale: 0.98 }}>
                  Ver projetos <ArrowDown aria-hidden="true" size={18} />
                </m.a>
                <m.a className="button button--secondary" href="#contato" whileHover={reducedMotion ? undefined : { x: 3, y: -3 }} whileTap={{ scale: 0.98 }}>
                  Entrar em contato <ArrowUpRight aria-hidden="true" size={18} />
                </m.a>
              </m.div>
              <p className="hero__stack">React · Next.js · Node.js · APIs · Cloud</p>
            </div>

            <m.aside className="engineering-panel" style={{ y: heroOffset }} aria-label="Sistema de engenharia">
              <div className="engineering-panel__head">
                <span>ENGINEERING SYSTEM</span>
                <span>/ 01</span>
              </div>
              <div className="engineering-panel__mark" aria-hidden="true">
                <div className="crosshair" />
                <Code2 size={48} strokeWidth={1.2} />
                <span>FULL<br />STACK</span>
              </div>
              <dl>
                <div><dt>PRODUTO</dt><dd>Experiências claras</dd></div>
                <div><dt>ARQUITETURA</dt><dd>Sistemas escaláveis</dd></div>
                <div><dt>ENTREGA</dt><dd>Código sustentável</dd></div>
                <div><dt>STATUS</dt><dd><span className="status-dot" /> Disponível</dd></div>
              </dl>
              <div className="engineering-panel__foot">
                <span>WEB / API / CLOUD</span>
                <Sparkles aria-hidden="true" size={16} />
              </div>
            </m.aside>
          </div>
          <a className="scroll-cue" href="#sobre">
            SCROLL <ChevronDown aria-hidden="true" size={16} />
          </a>
        </section>

        <section id="sobre" className="section section--bordered" aria-labelledby="about-title">
          <div className="shell">
            <Reveal>
              <div className="section-heading">
                <div className="section-kicker"><span>01</span><span>SOBRE</span></div>
                <div className="section-heading__content">
                  <h2 id="about-title">Engenharia de ponta a ponta, com o produto no centro.</h2>
                  <p>Sou Jainel Santana, desenvolvedor Full Stack focado em transformar requisitos complexos em produtos rápidos, acessíveis e fáceis de manter.</p>
                </div>
              </div>
            </Reveal>
            <Reveal className="expertise-grid">
              {expertise.map(({ icon: Icon, title, text }, index) => (
                <article className="expertise-card" key={title}>
                  <div className="expertise-card__head">
                    <span>0{index + 1}</span>
                    <Icon aria-hidden="true" size={24} strokeWidth={1.5} />
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="stack" className="section" aria-labelledby="stack-title">
          <div className="shell">
            <Reveal>
              <SectionHeading index="02" label="STACK" title="Ferramentas escolhidas pelo problema — não pela moda." />
            </Reveal>
            <Reveal className="stack-grid">
              {stackGroups.map(({ label, number, icon: Icon, technologies }) => (
                <m.article className="stack-card" key={label} whileHover={reducedMotion ? undefined : { y: -5 }}>
                  <div className="stack-card__head">
                    <span>{number}</span>
                    <Icon aria-hidden="true" size={28} strokeWidth={1.4} />
                  </div>
                  <h3>{label}</h3>
                  <ul>
                    {technologies.map((technology) => (
                      <li key={technology}><Check aria-hidden="true" size={14} /> {technology}</li>
                    ))}
                  </ul>
                </m.article>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="projetos" className="section section--dark" aria-labelledby="projects-title">
          <div className="shell">
            <Reveal>
              <div className="section-heading section-heading--light">
                <div className="section-kicker"><span>03</span><span>PROJETOS</span></div>
                <div className="section-heading__content">
                  <h2 id="projects-title">Código que resolve problemas reais.</h2>
                  <p>Uma seleção automática dos projetos públicos mais relevantes no GitHub.</p>
                </div>
              </div>
            </Reveal>
            <div className="projects-status">
              <span><span className="status-dot" /> {github.source === "live" ? "SINCRONIZADO COM GITHUB" : "SNAPSHOT PÚBLICO LOCAL"}</span>
              <a href={links.github} target="_blank" rel="noopener noreferrer">Ver todos os repositórios <ArrowUpRight aria-hidden="true" size={16} /></a>
            </div>
            <Reveal className="projects-grid">
              {github.projects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </Reveal>
          </div>
        </section>

        <section id="github" className="section" aria-labelledby="github-title">
          <div className="shell">
            <Reveal>
              <div className="section-heading">
                <div className="section-kicker"><span>04</span><span>GITHUB EM NÚMEROS</span></div>
                <div className="section-heading__content">
                  <h2 id="github-title">Trabalho aberto. Evolução contínua.</h2>
                  <p>Métricas públicas e atividade recente, sem transformar números em vaidade.</p>
                </div>
              </div>
            </Reveal>
            <Reveal className="stats-grid">
              <div className="stat-card"><span>REPOSITÓRIOS PÚBLICOS</span><strong>{String(github.publicRepos).padStart(2, "0")}</strong></div>
              <div className="stat-card"><span>PROJETOS EM DESTAQUE</span><strong>{String(github.projects.filter((project) => project.featured).length).padStart(2, "0")}</strong></div>
              <div className="stat-card"><span>LINGUAGENS RECENTES</span><strong>{String(github.languages.length).padStart(2, "0")}</strong></div>
              <div className="stat-card"><span>STARS PÚBLICAS</span><strong>{String(github.totalStars).padStart(2, "0")}</strong></div>
            </Reveal>
            <Reveal className="github-panels">
              <figure className="github-panel">
                <figcaption>COMMITS & ATIVIDADE</figcaption>
                <img
                  src="https://github-readme-stats.vercel.app/api?username=jainelsantana&show_icons=true&hide_border=true&bg_color=0A0A0A&title_color=FF6B00&text_color=FFFFFF&icon_color=FF6B00&locale=pt-br"
                  alt="Resumo público de commits e atividade de Jainel Santana no GitHub"
                  width="495"
                  height="195"
                  loading="lazy"
                />
              </figure>
              <figure className="github-panel">
                <figcaption>SEQUÊNCIA DE CONTRIBUIÇÕES</figcaption>
                <img
                  src="https://streak-stats.demolab.com?user=jainelsantana&theme=dark&hide_border=true&background=0A0A0A&ring=FF6B00&fire=FF6B00&currStreakLabel=FFFFFF&sideLabels=A3A3A3&dates=737373"
                  alt="Sequência pública de contribuições de Jainel Santana no GitHub"
                  width="495"
                  height="195"
                  loading="lazy"
                />
              </figure>
            </Reveal>
            <ul className="language-strip" aria-label="Linguagens em projetos recentes">
              {github.languages.map((language, index) => (
                <li key={language}><span style={{ width: `${Math.max(28, 100 - index * 14)}%` }} />{language}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="experiencia" className="section section--bordered" aria-labelledby="experience-title">
          <div className="shell">
            <Reveal>
              <div className="section-heading">
                <div className="section-kicker"><span>05</span><span>TRAJETÓRIA PÚBLICA</span></div>
                <div className="section-heading__content">
                  <h2 id="experience-title">Experiência construída entrega após entrega.</h2>
                  <p>Uma linha do tempo baseada no trabalho disponível publicamente. Histórico profissional completo sob consulta.</p>
                </div>
              </div>
            </Reveal>
            <ol className="timeline">
              {publicTimeline.map((item, index) => (
                <m.li
                  key={item.date}
                  initial={reducedMotion ? false : { opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-12%" }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <div className="timeline__index">0{index + 1}</div>
                  <time>{item.date}</time>
                  <div><h3>{item.title}</h3><p>{item.text}</p></div>
                </m.li>
              ))}
            </ol>
          </div>
        </section>

        <section id="redes" className="section social-section" aria-labelledby="social-title">
          <div className="shell">
            <Reveal>
              <div className="section-heading">
                <div className="section-kicker"><span>06</span><span>REDES</span></div>
                <div className="section-heading__content"><h2 id="social-title">Conexões abertas.</h2></div>
              </div>
            </Reveal>
            <div className="social-links">
              <a href={links.github} target="_blank" rel="noopener noreferrer">
                <span className="social-links__icon"><Github aria-hidden="true" /></span>
                <span><small>CÓDIGO & PROJETOS</small>GitHub</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
              <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
                <span className="social-links__icon"><Linkedin aria-hidden="true" /></span>
                <span><small>CONVERSAS & OPORTUNIDADES</small>LinkedIn</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section id="contato" className="section contact-section" aria-labelledby="contact-title">
          <div className="shell contact-layout">
            <Reveal className="contact-copy">
              <p className="section-kicker"><span>07</span><span>CONTATO</span></p>
              <h2 id="contact-title">Tem um problema interessante para resolver?</h2>
              <p>Conte-me sobre o contexto, o desafio e onde você quer chegar. A mensagem será preparada para continuar a conversa pelo LinkedIn.</p>
              <a className="contact-direct" href={links.linkedin} target="_blank" rel="noopener noreferrer">
                Falar diretamente no LinkedIn <ArrowUpRight aria-hidden="true" size={18} />
              </a>
            </Reveal>
            <Reveal><ContactForm /></Reveal>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell site-footer__top">
          <a className="wordmark wordmark--footer" href="#topo">JS<span>/</span></a>
          <p>Jainel Santana — Full Stack Developer</p>
          <p>Projetado e desenvolvido com intenção.</p>
        </div>
        <div className="shell site-footer__bottom">
          <span>© {new Date().getFullYear()} JAINEL SANTANA</span>
          <div><a href={links.github}>GITHUB</a><a href={links.linkedin}>LINKEDIN</a></div>
          <span>BRASIL / REMOTO</span>
        </div>
      </footer>

      <a className="back-to-top" href="#topo" aria-label="Voltar ao topo">
        <ArrowUp aria-hidden="true" size={18} />
      </a>
    </LazyMotion>
  );
}
