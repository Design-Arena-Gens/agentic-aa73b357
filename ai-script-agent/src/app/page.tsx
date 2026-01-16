"use client";

import { useCallback, useMemo, useState } from "react";
import {
  analyzeScript,
  ScriptAnalysis,
  SceneInsight,
} from "@/lib/analysis";

const SAMPLE_SCRIPT = `INT. CITY ROOFTOP - NIGHT
A chuva cai sobre a metrópole neon. Aurora encara o horizonte com determinação enquanto ajusta o casaco iluminado por hologramas.

ARMAZENAMENTO SUBTERRÂNEO - CONTÍNUO
Kai prepara o drone cromado, conectando cabos e verificando o mapa holográfico projetado na parede úmida.

INT. CORREDOR INDUSTRIAL - MAIS TARDE
A equipe avança pelo corredor estreito sob luzes intermitentes. As botas respingam em poças fluorescentes, ecos metálicos ressoam.`;

type Status = "idle" | "running" | "done" | "error";

export default function Home() {
  const [script, setScript] = useState(SAMPLE_SCRIPT);
  const [status, setStatus] = useState<Status>("idle");
  const [analysis, setAnalysis] = useState<ScriptAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError(null);
      setStatus("running");

      try {
        const result = analyzeScript(script);
        setAnalysis(result);
        setStatus("done");
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unexpected error while analysing the script.";
        setError(message);
        setStatus("error");
      }
    },
    [script]
  );

  const sceneCount = analysis?.sceneInsights.length ?? 0;

  const continuityNotes = useMemo(() => {
    if (!analysis) return [];
    const { globalStyle } = analysis;
    return [
      `Global tone: ${globalStyle.tone}.`,
      `Continuity directive: ${globalStyle.continuityNote}`,
      `Artistic anchors: ${globalStyle.artReferences.join(", ")}`,
      `Technical polish: ${globalStyle.technicalTerms.join(", ")}`,
    ];
  }, [analysis]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-10 px-6 pb-24 pt-12 text-slate-100 md:px-10">
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-black p-10 shadow-2xl shadow-slate-950/40">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold text-white md:text-4xl">
            Script Visual Director
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-300 md:text-base">
            Cole o roteiro completo, e o agente gera prompts em inglês com
            continuidade estética total para ferramentas como Google ImageFX ou
            Wisk. Ajusta estilo, iluminação, paleta e composição de maneira
            consistente para cada cena.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-6"
        >
          <label className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">
                Script ou roteiro
              </span>
              <button
                type="button"
                onClick={() => setScript(SAMPLE_SCRIPT)}
                className="text-xs font-semibold uppercase tracking-wide text-sky-300 transition hover:text-sky-200"
              >
                Carregar exemplo
              </button>
            </div>
            <textarea
              value={script}
              onChange={(event) => setScript(event.target.value)}
              placeholder="Cole aqui seu roteiro completo, usando parágrafos separados por uma linha em branco para cada cena."
              className="min-h-[280px] rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm leading-relaxed text-slate-100 shadow-inner shadow-slate-950/30 outline-none transition focus:border-sky-400/70 focus:outline-none focus:ring-2 focus:ring-sky-500/40 md:text-base"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={status === "running"}
              className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-2 text-sm font-semibold uppercase tracking-wide text-black shadow-lg shadow-sky-500/30 transition hover:bg-sky-400 hover:shadow-sky-400/40 disabled:pointer-events-none disabled:opacity-60 md:px-7 md:py-2.5"
            >
              {status === "running" ? "Analysing…" : "Gerar prompts"}
            </button>
            {analysis && (
              <span className="text-xs font-medium text-slate-400 md:text-sm">
                {sceneCount} cenas analisadas · {analysis.wordCount} palavras
              </span>
            )}
          </div>
        </form>

        {error && (
          <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </p>
        )}
      </section>

      {analysis && (
        <section className="flex flex-col gap-8">
          <GlobalStyleCard analysis={analysis} />
          <ContinuityNotes notes={continuityNotes} />
          <PromptList scenes={analysis.sceneInsights} />
        </section>
      )}
    </main>
  );
}

function GlobalStyleCard({ analysis }: { analysis: ScriptAnalysis }) {
  const { globalStyle } = analysis;

  return (
    <article className="rounded-3xl border border-white/10 bg-slate-950/80 p-8 shadow-lg shadow-black/40 backdrop-blur">
      <header className="flex flex-col gap-1 border-b border-white/10 pb-5">
        <h2 className="text-xl font-semibold text-white md:text-2xl">
          Perfil visual dominante
        </h2>
        <p className="text-sm text-slate-300 md:text-base">
          Base comum aplicada a todas as cenas para garantir consistência visual
          absoluta.
        </p>
      </header>
      <dl className="mt-6 grid gap-5 md:grid-cols-2">
        <InfoItem label="Identidade estética" value={globalStyle.visualStyle} />
        <InfoItem label="Tom narrativo" value={globalStyle.tone} />
        <InfoItem label="Paleta de cores" value={globalStyle.palette} />
        <InfoItem label="Iluminação" value={globalStyle.lighting} />
        <InfoItem label="Composição" value={globalStyle.composition} />
        <InfoItem label="Nível de realismo" value={globalStyle.realism} />
      </dl>
    </article>
  );
}

function ContinuityNotes({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <article className="rounded-3xl border border-white/5 bg-gradient-to-r from-slate-900/80 via-slate-900/70 to-slate-900/30 p-8 shadow-lg shadow-black/30 backdrop-blur">
      <header className="flex flex-col gap-1 pb-4">
        <h3 className="text-lg font-semibold text-white md:text-xl">
          Diretrizes de continuidade
        </h3>
        <p className="text-sm text-slate-300">
          Tenha sempre estas âncoras em mente ao gerar os visuais.
        </p>
      </header>
      <ul className="space-y-3 text-sm text-slate-200 md:text-base">
        {notes.map((note) => (
          <li
            key={note}
            className="rounded-2xl border border-white/5 bg-black/30 px-4 py-3"
          >
            {note}
          </li>
        ))}
      </ul>
    </article>
  );
}

function PromptList({ scenes }: { scenes: SceneInsight[] }) {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h3 className="text-xl font-semibold text-white md:text-2xl">
          Prompts prontos para ImageFX / Wisk
        </h3>
        <p className="text-sm text-slate-300 md:text-base">
          Copie cada prompt individualmente mantendo a continuidade estética.
        </p>
      </header>

      <div className="flex flex-col gap-5">
        {scenes.map((scene) => (
          <PromptCard key={scene.index} scene={scene} />
        ))}
      </div>
    </section>
  );
}

function PromptCard({ scene }: { scene: SceneInsight }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(scene.prompt).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  }, [scene.prompt]);

  return (
    <article className="group relative overflow-hidden rounded-3xl border border-white/5 bg-slate-950/80 p-6 shadow-lg shadow-black/40 transition hover:border-sky-400/50 hover:shadow-sky-500/30">
      <header className="flex flex-wrap items-center gap-3 pb-4">
        <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-100">
          Cena {scene.index + 1}
        </span>
        <span className="text-xs text-slate-400">
          Cenas-chave: {scene.characters.join(", ") || "personagens consistentes"}
        </span>
        <span className="text-xs text-slate-500">{scene.setting}</span>
        <button
          onClick={handleCopy}
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-sky-400/40 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-sky-300 transition hover:border-sky-300 hover:text-sky-100"
        >
          {copied ? "Copiado!" : "Copiar prompt"}
        </button>
      </header>
      <p className="text-sm leading-6 text-slate-100 md:text-base">
        {scene.prompt}
      </p>
      <footer className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
        <span className="rounded-full bg-white/5 px-3 py-1">
          Atmosfera: {scene.emotion}
        </span>
        {scene.symbols.length > 0 && (
          <span className="rounded-full bg-white/5 px-3 py-1">
            Símbolos: {scene.symbols.join(", ")}
          </span>
        )}
        <span className="rounded-full bg-white/5 px-3 py-1">
          Ação: {scene.keyActions.join(", ")}
        </span>
      </footer>
    </article>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-white/5 bg-white/5 px-4 py-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-300">
        {label}
      </dt>
      <dd className="text-sm text-slate-100 md:text-base">{value}</dd>
    </div>
  );
}
