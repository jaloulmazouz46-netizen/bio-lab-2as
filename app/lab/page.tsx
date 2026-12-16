
"use client";

import React, {
  useState,
  useRef,
  useMemo,
  useCallback,
  useEffect,
} from "react";

import {
  Microscope,
  Dna,
  Brain,
  Activity,
  FlaskConical,
  Atom,
  Eye,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ArrowRight,
  ArrowDown,
  Layers3,
  Scan,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  Sparkles,
  CircleDot,
  Move3D,
  Fingerprint,
  Waves,
  Info,
  X,
  Target,
  Network,
  ScanEye,
} from "lucide-react";

import {
  curriculumModules,
  microscopyLabels,
  type DiveLevelOrder,
  type ModuleId,
} from "@/data/curriculumData";

import Hologram3DStage from "@/components/lab/Hologram3DStage";
import { getPartDescription } from "@/data/partDetails";

/* =========================================================
   BIO-LAB 2AS — HOLOGRAPHIC SPATIAL INTERFACE
   ========================================================= */

const LEVELS = [1, 2, 3, 4, 5] as const;

const LEVEL_ZOOM = [
  "1x",
  "100x",
  "1,000x",
  "10,000x",
  "100,000x",
];

const MODULE_ICONS: Record<string, React.ElementType> = {
  brain: Brain,
  dna: Dna,
  microscope: Microscope,
  activity: Activity,
  atom: Atom,
  flask: FlaskConical,
  eye: Eye,
  network: Network,
  waves: Waves,
  fingerprint: Fingerprint,
};

function getModuleIcon(icon: string) {
  const normalized = String(icon).toLowerCase();

  return (
    MODULE_ICONS[normalized] ||
    MODULE_ICONS[normalized.replace("-icon", "")] ||
    Microscope
  );
}

function getModuleIconElement(icon: string, size: number, style?: React.CSSProperties) {
  return React.createElement(getModuleIcon(icon), { size, style });
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  return "";
}

function getMicroscopyLabel(value: string): string {
  const labels = microscopyLabels as Record<string, string>;
  return labels[value] || value;
}

/* =========================================================
   MAIN PAGE
   ========================================================= */

export default function BioLabPage() {
  const [activeModuleId, setActiveModuleId] = useState<ModuleId>(
    curriculumModules[0].id
  );

  const [activeLevel, setActiveLevel] = useState<DiveLevelOrder>(1);

  const [direction, setDirection] = useState<1 | -1>(1);

  // فتح مستوى محدد مباشرة من رابط خارجي مثل /lab?module=nervous-regulation&level=3
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get("module");
    const lvl = Number(params.get("level"));
    if (wanted && curriculumModules.some((m) => m.id === wanted)) {
      setActiveModuleId(wanted as ModuleId);
      if (Number.isInteger(lvl) && lvl >= 1 && lvl <= 5) setActiveLevel(lvl as DiveLevelOrder);
    }
  }, []);

  const [challengeVisible, setChallengeVisible] = useState(false);

  const [sheetExpanded, setSheetExpanded] = useState(false);

  const [sheetCollapsed, setSheetCollapsed] = useState(false);

  const [activeTab, setActiveTab] = useState<"analysis" | "elements">(
    "analysis"
  );

  const [partSelection, setPartSelection] = useState<{ diveId: string; part: string } | null>(null);

  const [fullscreen, setFullscreen] = useState(false);

  const [mobileMenu, setMobileMenu] = useState(false);

  const stageContainerRef = useRef<HTMLDivElement>(null);

  /* -------------------------------------------------------
     ACTIVE DATA
     ------------------------------------------------------- */

  const activeModule = useMemo(() => {
    return (
      curriculumModules.find(
        (module) => module.id === activeModuleId
      ) || curriculumModules[0]
    );
  }, [activeModuleId]);

  const activeDive = useMemo(() => {
    return (
      activeModule.levels.find(
        (level) => level.order === activeLevel
      ) || activeModule.levels[0]
    );
  }, [activeModule, activeLevel]);

  const selectedPart = partSelection?.diveId === activeDive.id ? partSelection.part : null;

  const selectPart = useCallback((part: string) => {
    setPartSelection({ diveId: activeDive.id, part });
    setActiveTab("elements");
  }, [activeDive.id]);

  const theme = activeModule.theme;

  const progress = (activeLevel / 5) * 100;

  const isFirstLevel = activeLevel === 1;
  const isLastLevel = activeLevel === 5;

  /* -------------------------------------------------------
     NAVIGATION
     ------------------------------------------------------- */

  const changeModule = useCallback((id: ModuleId) => {
    setActiveModuleId(id);
    setActiveLevel(1);
    setPartSelection(null);
    setDirection(1);
    setChallengeVisible(false);
    setSheetExpanded(false);
    setSheetCollapsed(false);
    setMobileMenu(false);
  }, []);

  const diveDeeper = useCallback(() => {
    setPartSelection(null);
    setActiveLevel((current) => {
      const next = Math.min(5, current + 1);
      return next as DiveLevelOrder;
    });

    setDirection(1);
    setChallengeVisible(false);
    setSheetCollapsed(false);
  }, []);

  const goBack = useCallback(() => {
    setPartSelection(null);
    setActiveLevel((current) => {
      const previous = Math.max(1, current - 1);
      return previous as DiveLevelOrder;
    });

    setDirection(-1);
    setChallengeVisible(false);
  }, []);

  const jumpToLevel = useCallback((level: DiveLevelOrder) => {
    setPartSelection(null);
    setDirection(level > activeLevel ? 1 : -1);
    setActiveLevel(level);
    setChallengeVisible(false);
    setSheetCollapsed(false);
  }, [activeLevel]);

  const resetLab = useCallback(() => {
    setPartSelection(null);
    setActiveLevel(1);
    setDirection(-1);
    setChallengeVisible(false);
    setSheetExpanded(false);
    setSheetCollapsed(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        target?.isContentEditable ||
        tag === "input" ||
        tag === "textarea" ||
        tag === "select"
      ) return;

      if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") {
        event.preventDefault();
        setPartSelection(null);
        setActiveLevel((current) => Math.min(5, current + 1) as DiveLevelOrder);
        setDirection(1);
        setChallengeVisible(false);
      } else if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") {
        event.preventDefault();
        setPartSelection(null);
        setActiveLevel((current) => Math.max(1, current - 1) as DiveLevelOrder);
        setDirection(-1);
        setChallengeVisible(false);
      } else if (event.key === "Home") {
        event.preventDefault();
        resetLab();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [resetLab]);

  /* -------------------------------------------------------
     FULLSCREEN
     ------------------------------------------------------- */

  const toggleFullscreen = async () => {
    const element = stageContainerRef.current;

    if (!element) return;

    try {
      if (!document.fullscreenElement) {
        await element.requestFullscreen();
        setFullscreen(true);
      } else {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      setFullscreen(Boolean(document.fullscreenElement));
    }
  };

  /* -------------------------------------------------------
     RESPONSIVE DATA
     ------------------------------------------------------- */

  const visualElements = activeDive.visualElements || [];
  const keywords = activeDive.keywords || [];

  return (
    <main
      dir="rtl"
      className="relative h-dvh w-full overflow-hidden bg-[#1b1744] text-slate-300 selection:bg-violet-400/40"
      style={{
        "--lab-primary": theme.primary,
        "--lab-secondary": theme.secondary,
        "--lab-glow": theme.glow,
      } as React.CSSProperties}
    >
      {/* ===================================================
          01. ATMOSPHERE
      =================================================== */}

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">

        <div
          className="absolute left-1/2 top-1/2 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.08] blur-[130px] transition-colors duration-1000"
          style={{ background: theme.primary }}
        />

        <div className="absolute inset-0 bg-[linear-gradient(rgba(25,60,80,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(25,60,80,0.045)_1px,transparent_1px)] bg-[size:48px_48px]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#1b1744_90%)]" />

      </div>

      {/* ===================================================
          02. TOP HEADER
      =================================================== */}

      <header className="absolute inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-5">

        <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#2a2370]/85 px-3 py-3 shadow-[0_10px_50px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:px-5">

          {/* BRAND */}

          <div className="flex shrink-0 items-center gap-3">

            <div
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border"
              style={{
                borderColor: `${theme.primary}55`,
                background: `${theme.primary}12`,
                color: theme.primary,
                boxShadow: `0 0 25px ${theme.glow}20`,
              }}
            >
              <Microscope size={21} />

              <span
                className="absolute -right-1 -top-1 h-2 w-2 rounded-full"
                style={{ background: theme.primary }}
              />
            </div>

            <div className="hidden sm:block">
              <h1 className="text-sm font-black tracking-[0.12em] text-slate-200">
                BIO<span style={{ color: theme.primary }}>-LAB</span>
              </h1>

              <p className="mt-0.5 text-[9px] tracking-[0.2em] text-violet-200/60">
                مختبر بيولوجي ثلاثي الأبعاد
              </p>
            </div>

          </div>

          {/* MODULE NAVIGATION */}

          <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex">

            {curriculumModules.map((module) => {
              const ModuleIcon = getModuleIcon(module.icon);

              const selected = module.id === activeModuleId;

              return (
                <button
                  key={module.id}
                  onClick={() => changeModule(module.id)}
                  className={`group relative flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold transition-all duration-300 ${
                    selected
                      ? "bg-white/[0.07] text-slate-100"
                      : "text-violet-200/70 hover:bg-white/[0.04] hover:text-slate-300"
                  }`}
                  style={
                    selected
                      ? {
                          color: theme.primary,
                        }
                      : undefined
                  }
                >
                  <ModuleIcon size={15} />

                  <span className="max-w-[110px] truncate">
                    {module.title}
                  </span>

                  {selected && (
                    <span
                      className="absolute bottom-0 left-1/2 h-[2px] w-7 -translate-x-1/2 rounded-full"
                      style={{
                        background: theme.primary,
                        boxShadow: `0 0 12px ${theme.glow}`,
                      }}
                    />
                  )}
                </button>
              );
            })}

          </nav>

          {/* MOBILE MODULE SELECTOR */}

          <div className="relative xl:hidden">

            <button
              onClick={() => setMobileMenu(!mobileMenu)}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs"
            >
              {getModuleIconElement(activeModule.icon, 16, { color: theme.primary })}

              <span className="max-w-[105px] truncate text-slate-300">
                {activeModule.title}
              </span>

              <ChevronDown size={13} />
            </button>

            {mobileMenu && (
              <div className="absolute right-0 top-12 z-50 max-h-[65dvh] w-64 overflow-y-auto rounded-2xl border border-white/10 bg-[#2f2879] p-2 shadow-2xl">

                {curriculumModules.map((module) => {
                  const ModuleIcon = getModuleIcon(module.icon);

                  return (
                    <button
                      key={module.id}
                      onClick={() => changeModule(module.id)}
                      className="flex w-full items-center gap-3 rounded-xl p-3 text-right text-xs text-slate-400 transition hover:bg-white/[0.06]"
                    >
                      <ModuleIcon size={17} />

                      <span>{module.title}</span>
                    </button>
                  );
                })}

              </div>
            )}

          </div>

          {/* STATUS */}

          <div className="hidden shrink-0 items-center gap-3 sm:flex">

            <div className="flex items-center gap-2 rounded-full border border-emerald-500/15 bg-emerald-500/[0.05] px-3 py-1.5">

              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>

              <span className="text-[9px] tracking-wider text-emerald-400">
                النظام يعمل
              </span>

            </div>

            <div className="h-7 w-px bg-white/10" />

            <div className="text-left">
              <p className="text-[9px] text-violet-200/60">النسخة الدراسية</p>
              <p className="text-[10px] font-bold text-slate-400">2AS / DZ</p>
            </div>

          </div>

        </div>

        {/* BREADCRUMB */}

        <div className="mx-auto mt-2 flex max-w-[1800px] items-center justify-between px-2 sm:px-4">

          <div className="flex min-w-0 items-center gap-2 overflow-x-auto text-[10px]">

            <span className="shrink-0 text-violet-200/60">
              مختبر الأحياء
            </span>

            <ChevronLeft size={11} className="shrink-0 text-slate-700" />

            <span className="shrink-0 font-semibold" style={{ color: theme.primary }}>
              {activeModule.title}
            </span>

            <ChevronLeft size={11} className="shrink-0 text-slate-700" />

            <span className="shrink-0 text-violet-200/70">
              {activeDive.title}
            </span>

          </div>

          <div className="hidden shrink-0 items-center gap-2 text-[9px] text-violet-200/60 sm:flex">
            <Layers3 size={12} />
            <span>استكشاف ثلاثي الأبعاد</span>
          </div>

        </div>

        {/* LEVEL PROGRESS */}

        <div className="mx-auto mt-3 flex max-w-[1800px] items-center gap-2 px-2 sm:px-4">

          <span className="shrink-0 text-[9px] text-violet-200/60">
            التكبير
          </span>

          <div className="flex h-[3px] flex-1 overflow-hidden rounded-full bg-white/[0.06]">

            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progress}%`,
                background: theme.primary,
                boxShadow: `0 0 12px ${theme.glow}`,
              }}
            />

          </div>

          <span
            className="shrink-0 text-[9px] font-bold"
            style={{ color: theme.primary }}
          >
            {activeLevel}/05
          </span>

        </div>

      </header>

      {/* ===================================================
          03. MAIN 3D STAGE
      =================================================== */}

      <section
        ref={stageContainerRef}
        className="absolute inset-0 z-10 overflow-hidden bg-[#1b1744]"
      >

        {/* 3D MODEL */}

        <div className="absolute inset-0 z-0">

          <Hologram3DStage
            moduleId={activeModuleId}
            level={activeLevel - 1}
            dir={direction}
            theme={theme}
            parts={visualElements}
            selectedPart={selectedPart}
            onSelectPart={selectPart}
          />

        </div>

        {/* RETICLE OVERLAY */}

        <div className="pointer-events-none absolute inset-0 z-10">

          {/* CORNER FRAME */}

          <div className="absolute left-4 top-[155px] h-10 w-10 rounded-tl-lg border-l border-t opacity-60 sm:left-8 sm:top-[145px]"
            style={{ borderColor: theme.primary }}
          />

          <div className="absolute right-4 top-[155px] h-10 w-10 rounded-tr-lg border-r border-t opacity-60 sm:right-8 sm:top-[145px]"
            style={{ borderColor: theme.primary }}
          />

          <div className="absolute bottom-24 left-4 h-10 w-10 rounded-bl-lg border-b border-l opacity-50 sm:bottom-8 sm:left-8"
            style={{ borderColor: theme.primary }}
          />

          <div className="absolute bottom-24 right-4 h-10 w-10 rounded-br-lg border-b border-r opacity-50 sm:bottom-8 sm:right-8"
            style={{ borderColor: theme.primary }}
          />

          {/* CENTER CROSSHAIR */}

          <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 opacity-20 md:block">

            <div
              className="relative h-24 w-24 rounded-full border"
              style={{ borderColor: theme.primary }}
            >
              <div className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2"
                style={{ background: theme.primary }}
              />

              <div className="absolute bottom-0 left-1/2 h-3 w-px -translate-x-1/2"
                style={{ background: theme.primary }}
              />

              <div className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2"
                style={{ background: theme.primary }}
              />

              <div className="absolute right-0 top-1/2 h-px w-3 -translate-y-1/2"
                style={{ background: theme.primary }}
              />

              <div
                className="absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ background: theme.primary }}
              />

            </div>

          </div>

          {/* TOP LEFT LIVE DATA */}

          <div className="absolute left-7 top-[205px] sm:left-12 sm:top-[195px]">

            <div className="flex items-center gap-2 text-[9px] tracking-widest text-violet-200/60">
              <Scan size={12} style={{ color: theme.primary }} />
              التكبير الحالي
            </div>

            <p
              className="mt-1 font-mono text-2xl font-bold tracking-tight sm:text-3xl"
              style={{
                color: theme.primary,
                textShadow: `0 0 20px ${theme.glow}`,
              }}
            >
              {activeDive.zoomLevel}
            </p>

            <p className="mt-1 text-[10px] text-violet-200/70">
              {activeDive.realSize}
            </p>

          </div>

          {/* TOP RIGHT MODEL INFORMATION */}

          <div className="absolute right-7 top-[205px] text-left sm:right-12 sm:top-[195px]">

            <p className="text-[9px] tracking-widest text-violet-200/60">
              معرّف العينة
            </p>

            <p className="mt-1 font-mono text-xs text-slate-400">
              BL-{String(activeLevel).padStart(2, "0")}-DZ
            </p>

            <div className="mt-2 flex items-center justify-end gap-1.5">
              <CircleDot size={11} style={{ color: theme.primary }} />

              <span className="text-[9px] text-violet-200/60">
                {getMicroscopyLabel(activeDive.microscopyType)}
              </span>
            </div>

          </div>

          {/* BOTTOM DATA */}

          <div className="absolute bottom-28 left-7 hidden sm:block">
            <p className="font-mono text-[9px] text-violet-200/60">
              مختبر الأحياء / 2 ثانوي / الجزائر
            </p>
            <p className="mt-1 text-[9px] text-slate-700">
              محرّك العرض المجسّم
            </p>
          </div>

          <div className="absolute bottom-28 right-7 hidden sm:block">
            <p className="font-mono text-[9px] text-violet-200/60">
              المستوى البنيوي: {activeLevel} / 05
            </p>
          </div>

        </div>

        {/* FULLSCREEN BUTTON */}

        <button
          onClick={toggleFullscreen}
          className="absolute bottom-[105px] left-5 z-30 hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#2f2879]/80 text-violet-200/70 backdrop-blur-xl transition hover:text-slate-200 sm:flex"
          title="ملء الشاشة"
        >
          {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>

      </section>

      {/* ===================================================
          04. DEPTH RULER
      =================================================== */}

      <aside className="absolute left-3 top-1/2 z-30 hidden -translate-y-1/2 md:block">

        <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#2a2370]/75 px-3 py-5 backdrop-blur-2xl">

          <div className="mb-1 flex flex-col items-center gap-1">
            <ZoomIn size={15} style={{ color: theme.primary }} />

            <span className="text-[8px] tracking-widest text-violet-200/60">
              المستوى
            </span>
          </div>

          <div className="relative flex flex-col items-center gap-5">

            <div className="absolute bottom-2 top-2 w-px bg-white/10" />

            {LEVELS.map((level, index) => {
              const selected = activeLevel === level;
              const unlocked = level <= activeLevel;

              return (
                <button
                  key={level}
                  onClick={() => jumpToLevel(level as DiveLevelOrder)}
                  className="group relative z-10 flex flex-col items-center gap-1.5"
                  title={`المستوى ${level}`}
                >

                  <span
                    className="flex h-3 w-3 items-center justify-center rounded-full border transition-all duration-300"
                    style={{
                      borderColor: selected ? theme.primary : "#344253",
                      background: selected ? theme.primary : "#2a2370",
                      boxShadow: selected
                        ? `0 0 15px ${theme.glow}`
                        : "none",
                    }}
                  />

                  <span
                    className="font-mono text-[9px] transition-colors"
                    style={{
                      color: selected
                        ? theme.primary
                        : unlocked
                          ? "#8A9AAA"
                          : "#394453",
                    }}
                  >
                    {LEVEL_ZOOM[index]}
                  </span>

                  {selected && (
                    <span
                      className="absolute -right-2 top-0 h-full w-[2px] rounded-full"
                      style={{ background: theme.primary }}
                    />
                  )}

                </button>
              );
            })}

          </div>

          <div className="mt-1 h-px w-8 bg-white/10" />

          <span className="text-[8px] text-violet-200/60">
            5 مستويات
          </span>

        </div>

      </aside>

      {/* ===================================================
          05. BIO INSPECTOR - DESKTOP
      =================================================== */}

      <aside
        className="absolute right-5 top-[185px] z-30 hidden w-[320px] max-h-[calc(100dvh-300px)] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#2a2370]/90 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl lg:flex"
      >

        {/* INSPECTOR HEADER */}

        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">

          <div className="flex items-center gap-2.5">

            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                color: theme.primary,
                background: `${theme.primary}14`,
              }}
            >
              <ScanEye size={17} />
            </div>

            <div>
              <h2 className="text-xs font-bold text-slate-200">
                المحلل الحيوي
              </h2>

              <p className="mt-0.5 text-[8px] tracking-widest text-violet-200/60">
                مستكشف البنى / 01
              </p>
            </div>

          </div>

          <span
            className="h-2 w-2 rounded-full"
            style={{
              background: theme.primary,
              boxShadow: `0 0 10px ${theme.glow}`,
            }}
          />

        </div>

        {/* LEVEL TITLE */}

        <div className="border-b border-white/[0.06] p-4">

          <p className="mb-2 text-[9px] tracking-widest text-violet-200/60">
            المستوى البنيوي الحالي
          </p>

          <h3 className="text-base font-black leading-relaxed text-slate-200">
            {activeDive.title}
          </h3>

          <div className="mt-3 flex flex-wrap gap-1.5">

            {keywords.map((keyword, index) => (
              <span
                key={`${keyword}-${index}`}
                className="rounded-md border px-2 py-1 text-[9px]"
                style={{
                  borderColor: `${theme.primary}25`,
                  color: theme.secondary,
                  background: `${theme.primary}08`,
                }}
              >
                {keyword}
              </span>
            ))}

          </div>

        </div>

        {/* TABS */}

        <div className="flex gap-5 border-b border-white/[0.06] px-4">

          <button
            onClick={() => setActiveTab("analysis")}
            className="relative py-3 text-[10px] font-semibold"
            style={{
              color: activeTab === "analysis" ? theme.primary : "#64748B",
            }}
          >
            التحليل العلمي

            {activeTab === "analysis" && (
              <span
                className="absolute bottom-0 right-0 left-0 h-[2px]"
                style={{ background: theme.primary }}
              />
            )}
          </button>

          <button
            onClick={() => setActiveTab("elements")}
            className="relative py-3 text-[10px] font-semibold"
            style={{
              color: activeTab === "elements" ? theme.primary : "#64748B",
            }}
          >
            المكونات المجهرية

            {activeTab === "elements" && (
              <span
                className="absolute bottom-0 right-0 left-0 h-[2px]"
                style={{ background: theme.primary }}
              />
            )}
          </button>

        </div>

        {/* SCROLL CONTENT */}

        <div className="flex-1 overflow-y-auto p-4 [scrollbar-width:thin] [scrollbar-color:#263747_transparent]">

          {activeTab === "analysis" ? (

            <div className="space-y-5">

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Info size={13} style={{ color: theme.primary }} />
                  <h4 className="text-[10px] font-bold text-slate-300">
                    الوصف العلمي
                  </h4>
                </div>

                <p className="text-[11px] leading-7 text-slate-400">
                  {activeDive.description}
                </p>
              </div>

              <div
                className="rounded-xl border p-3"
                style={{
                  borderColor: `${theme.primary}25`,
                  background: `${theme.primary}08`,
                }}
              >
                <div className="mb-2 flex items-center gap-2">
                  <Activity size={14} style={{ color: theme.primary }} />

                  <h4 className="text-[10px] font-bold text-slate-300">
                    الوظيفة الحيوية
                  </h4>
                </div>

                <p className="text-[11px] leading-7 text-slate-400">
                  {activeDive.vitalFunction}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Microscope size={13} style={{ color: theme.primary }} />

                  <h4 className="text-[10px] font-bold text-slate-300">
                    تقنية الملاحظة
                  </h4>
                </div>

                <p className="text-[11px] text-violet-200/70">
                  {getMicroscopyLabel(activeDive.microscopyType)}
                </p>
              </div>

            </div>

          ) : (

            <div className="space-y-3">

              <div className="mb-3 flex items-center gap-2">
                <Layers3 size={13} style={{ color: theme.primary }} />

                <h4 className="text-[10px] font-bold text-slate-300">
                  العناصر المرئية في المجسم
                </h4>
              </div>

              {selectedPart && (
                <div
                  className="rounded-xl border p-3"
                  style={{ borderColor: `${theme.primary}45`, background: `${theme.primary}0d` }}
                >
                  <p className="text-[11px] font-bold" style={{ color: theme.primary }}>{selectedPart}</p>
                  <p className="mt-2 text-[10px] leading-6 text-slate-300">
                    {getPartDescription(selectedPart, activeDive.description)}
                  </p>
                </div>
              )}

              {visualElements.map((element, index) => (
                <button
                  key={`${element}-${index}`}
                  type="button"
                  onClick={() => selectPart(element)}
                  aria-pressed={selectedPart === element}
                  className="flex w-full items-center gap-3 rounded-xl border p-3 text-right transition-colors"
                  style={{
                    borderColor: selectedPart === element ? `${theme.primary}70` : "rgba(255,255,255,.06)",
                    background: selectedPart === element ? `${theme.primary}12` : "rgba(255,255,255,.02)",
                  }}
                >

                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      background: `${theme.primary}12`,
                      color: theme.primary,
                    }}
                  >
                    <CircleDot size={13} />
                  </div>

                  <span className="text-[10px] leading-5 text-slate-400">
                    {formatValue(element)}
                  </span>

                  <span className="mr-auto font-mono text-[9px] text-slate-700">
                    0{index + 1}
                  </span>

                </button>
              ))}

              {visualElements.length === 0 && (
                <p className="text-[10px] text-violet-200/60">
                  لا توجد عناصر مسجلة لهذا المستوى.
                </p>
              )}

            </div>

          )}

        </div>

        {/* CHALLENGE */}

        <div className="border-t border-white/[0.07] p-4">

          {!challengeVisible ? (

            <button
              onClick={() => setChallengeVisible(true)}
              className="group flex w-full items-center justify-between rounded-xl border p-3 transition-all duration-300 hover:bg-white/[0.04]"
              style={{
                borderColor: `${theme.primary}40`,
                background: `${theme.primary}09`,
              }}
            >

              <div className="flex items-center gap-2.5">

                <Target size={17} style={{ color: theme.primary }} />

                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-300">
                    اختبار الفهم العلمي
                  </p>

                  <p className="mt-1 text-[8px] text-violet-200/60">
                    اكشف سؤال التحدّي
                  </p>
                </div>

              </div>

              <ChevronLeft size={15} style={{ color: theme.primary }} />

            </button>

          ) : (

            <div
              className="rounded-xl border p-3"
              style={{
                borderColor: `${theme.primary}40`,
                background: `${theme.primary}09`,
              }}
            >

              <div className="mb-2 flex items-center justify-between">

                <div className="flex items-center gap-2">
                  <Sparkles size={14} style={{ color: theme.primary }} />

                  <span className="text-[10px] font-bold text-slate-300">
                    سؤال التحدي
                  </span>
                </div>

                <button
                  onClick={() => setChallengeVisible(false)}
                  className="text-violet-200/60 hover:text-slate-300"
                >
                  <X size={13} />
                </button>

              </div>

              <p className="text-[11px] leading-7 text-slate-300">
                {activeDive.challengeQuestion}
              </p>

            </div>

          )}

        </div>

      </aside>

      {/* ===================================================
          06. MOBILE BIO INSPECTOR
      =================================================== */}

      <section
        className={`absolute inset-x-0 bottom-0 z-40 flex flex-col rounded-t-[26px] border-t border-white/10 bg-[#2a2370]/95 shadow-[0_-20px_70px_rgba(0,0,0,0.5)] backdrop-blur-3xl transition-all duration-500 lg:hidden ${
          sheetCollapsed
            ? "h-[78px]"
            : sheetExpanded
              ? "h-[72dvh]"
              : "h-[24dvh] max-h-[180px]"
        }`}
      >

        {/* DRAG HANDLE */}

        <button
          onClick={() => {
            if (sheetCollapsed) {
              setSheetCollapsed(false);
              return;
            }

            setSheetExpanded(!sheetExpanded);
          }}
          className="flex shrink-0 flex-col items-center gap-2 py-3"
        >

          <span className="h-1 w-10 rounded-full bg-slate-700" />

          <div className="flex w-full items-center justify-between px-5">

            <div className="flex items-center gap-2">

              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                style={{
                  background: `${theme.primary}12`,
                  color: theme.primary,
                }}
              >
                <ScanEye size={16} />
              </div>

              <div className="text-right">
                <p className="text-[11px] font-bold text-slate-300">
                  المحلل الحيوي
                </p>

                <p className="mt-0.5 text-[8px] text-violet-200/60">
                  {activeDive.title}
                </p>
              </div>

            </div>

            <div className="flex items-center gap-3">

              <span
                className="font-mono text-[10px]"
                style={{ color: theme.primary }}
              >
                {activeLevel}/5
              </span>

              {sheetCollapsed ? (
                <ChevronUp size={16} className="text-violet-200/70" />
              ) : sheetExpanded ? (
                <ChevronDown size={16} className="text-violet-200/70" />
              ) : (
                <ChevronUp size={16} className="text-violet-200/70" />
              )}

            </div>

          </div>

        </button>

        {!sheetCollapsed && (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-24">

            <div className="flex gap-4 border-b border-white/[0.06] pb-3">

              <button
                onClick={() => setActiveTab("analysis")}
                className="pb-2 text-[10px]"
                style={{
                  color: activeTab === "analysis" ? theme.primary : "#64748B",
                }}
              >
                التحليل العلمي
              </button>

              <button
                onClick={() => setActiveTab("elements")}
                className="pb-2 text-[10px]"
                style={{
                  color: activeTab === "elements" ? theme.primary : "#64748B",
                }}
              >
                العناصر المجهرية
              </button>

            </div>

            <div className="py-4">

              {activeTab === "analysis" ? (

                <div className="space-y-4">

                  <div>
                    <p className="mb-2 text-[10px] font-bold text-slate-300">
                      الوصف العلمي
                    </p>

                    <p className="text-[11px] leading-7 text-slate-400">
                      {activeDive.description}
                    </p>
                  </div>

                  <div
                    className="rounded-xl border p-3"
                    style={{
                      borderColor: `${theme.primary}25`,
                      background: `${theme.primary}08`,
                    }}
                  >
                    <p className="mb-2 text-[10px] font-bold text-slate-300">
                      الوظيفة الحيوية
                    </p>

                    <p className="text-[11px] leading-7 text-slate-400">
                      {activeDive.vitalFunction}
                    </p>
                  </div>

                  <p className="text-[10px] text-violet-200/70">
                    {getMicroscopyLabel(activeDive.microscopyType)}
                  </p>

                </div>

              ) : (

                <div className="flex flex-wrap gap-2">

                  {visualElements.map((element, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => selectPart(element)}
                      aria-pressed={selectedPart === element}
                      className="rounded-lg border px-3 py-2 text-[10px] transition-colors"
                      style={{
                        borderColor: selectedPart === element ? `${theme.primary}70` : "rgba(255,255,255,.1)",
                        color: selectedPart === element ? theme.primary : "#94a3b8",
                        background: selectedPart === element ? `${theme.primary}12` : "rgba(255,255,255,.03)",
                      }}
                    >
                      {formatValue(element)}
                    </button>
                  ))}

                </div>

              )}

              {selectedPart && (
                <div className="mt-4 rounded-xl border p-3" style={{ borderColor: `${theme.primary}40`, background: `${theme.primary}0d` }}>
                  <p className="text-[11px] font-bold" style={{ color: theme.primary }}>{selectedPart}</p>
                  <p className="mt-2 text-[10px] leading-6 text-slate-300">
                    {getPartDescription(selectedPart, activeDive.description)}
                  </p>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {keywords.map((keyword, index) => (
                  <span
                    key={index}
                    className="rounded-md border px-2 py-1 text-[9px]"
                    style={{
                      borderColor: `${theme.primary}30`,
                      color: theme.secondary,
                    }}
                  >
                    {keyword}
                  </span>
                ))}
              </div>

              <button
                onClick={() => setChallengeVisible(!challengeVisible)}
                className="mt-5 flex w-full items-center justify-between rounded-xl border p-3 text-[10px]"
                style={{
                  borderColor: `${theme.primary}35`,
                  color: theme.primary,
                  background: `${theme.primary}08`,
                }}
              >
                <span className="flex items-center gap-2">
                  <Target size={15} />
                  سؤال التحدي العلمي
                </span>

                <ChevronDown size={14} />
              </button>

              {challengeVisible && (
                <p className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11px] leading-7 text-slate-300">
                  {activeDive.challengeQuestion}
                </p>
              )}

            </div>

          </div>
        )}

      </section>

      {/* ===================================================
          07. FLOATING BOTTOM CONTROL BAR
      =================================================== */}

      <footer className="pointer-events-none absolute inset-x-0 bottom-4 z-50 flex justify-center px-4 lg:bottom-6">

        <div className="pointer-events-auto flex w-full max-w-[430px] items-center gap-2 rounded-2xl border border-white/[0.10] bg-[#2a2370]/95 p-2 shadow-[0_10px_50px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:rounded-full">

          {/* BACK */}

          <button
            onClick={goBack}
            disabled={isFirstLevel}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] text-[11px] font-semibold text-slate-400 transition hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-30 sm:rounded-full"
          >
            <ArrowRight size={15} />
            رجوع
          </button>

          {/* RESET */}

          <button
            onClick={resetLab}
            title="إعادة البداية"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] text-violet-200/70 transition hover:text-slate-200 sm:rounded-full"
          >
            <RotateCcw size={15} />
          </button>

          {/* DIVE */}

          <button
            onClick={diveDeeper}
            disabled={isLastLevel}
            className="relative flex h-11 flex-[1.35] items-center justify-center gap-2 overflow-hidden rounded-xl px-3 text-[11px] font-black text-[#1b1744] transition-all duration-300 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35 sm:rounded-full"
            style={{
              background: theme.primary,
              boxShadow: `0 0 25px ${theme.glow}35`,
            }}
          >

            <span className="relative z-10">
              {isLastLevel ? "نهاية الغوص" : "غوص أعمق"}
            </span>

            {!isLastLevel && (
              <ArrowDown size={15} className="relative z-10" />
            )}

            <span className="absolute inset-0 -translate-x-full animate-[shimmer_4s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

          </button>

        </div>

      </footer>

      {/* ===================================================
          DESKTOP / TOUCH CONTROL HINT
      =================================================== */}

      <div className="pointer-events-none absolute bottom-[88px] left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/[0.07] bg-[#2a2370]/70 px-3 py-1.5 text-[9px] text-violet-200/70 backdrop-blur-xl sm:flex lg:bottom-[88px] lg:left-1/2">
        <Move3D size={12} style={{ color: theme.primary }} />
        <span>اسحب بالفأرة للدوران</span>
        <span className="text-slate-700">•</span>
        <span>عجلة الفأرة للتقريب</span>
        <span className="text-slate-700">•</span>
        <span>← / → للدوران · + / − للتقريب (بعد تحديد المجسم)</span>
        <span className="text-slate-700">•</span>
        <span>W / ↑ غوص أعمق</span>
        <span className="text-slate-700">•</span>
        <span>S / ↓ رجوع</span>
        <span className="text-slate-700">•</span>
        <span>الهاتف: إصبع للدوران وإصبعان للتقريب</span>
      </div>

      {/* ===================================================
          08. MOBILE DEPTH INDICATOR
      =================================================== */}

      <div className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-3 md:hidden">

        {LEVELS.map((level) => (
          <button
            key={level}
            onClick={() => jumpToLevel(level as DiveLevelOrder)}
            className="h-1.5 w-1.5 rounded-full transition-all duration-300"
            style={{
              background:
                activeLevel === level ? theme.primary : "#334155",
              boxShadow:
                activeLevel === level ? `0 0 10px ${theme.glow}` : "none",
              transform:
                activeLevel === level ? "scale(1.8)" : "scale(1)",
            }}
            aria-label={`المستوى ${level}`}
          />
        ))}

      </div>

      {/* ===================================================
          09. BOTTOM STATUS
      =================================================== */}

      <div className="pointer-events-none absolute bottom-[82px] right-6 z-20 hidden flex-col items-end gap-1 lg:flex">

        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-violet-200/60">
            المجسم التفاعلي يعمل
          </span>

          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: theme.primary }}
          />
        </div>

        <span className="font-mono text-[8px] text-slate-700">
          مختبر الأحياء / محرك المجسمات / 1.0
        </span>

      </div>

      {/* ===================================================
          10. GLOBAL STYLES
      =================================================== */}

      <style jsx global>{`
        @keyframes shimmer {
          100% {
            transform: translateX(200%);
          }
        }

        * {
          scrollbar-width: thin;
          scrollbar-color: #263747 transparent;
        }

        button {
          -webkit-tap-highlight-color: transparent;
        }

        ::selection {
          background: rgba(16, 185, 129, 0.25);
        }
      `}</style>

    </main>
  );
}
