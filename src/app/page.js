"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Github, Copy, RefreshCw } from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.8,
      ease: "easeOut",
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: "easeOut",
    },
  },
};

function useTypewriter(text, speed) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index += 1;
      setDisplayed(text.slice(0, index));
      if (index >= text.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return displayed;
}

function CopyButton({ text, disabled = false }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (disabled) return;
    try {
      let value = text;
      if (typeof window !== "undefined" && text && text.startsWith("/")) {
        value = `${window.location.origin}${text}`;
      }
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.96 }}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      onClick={handleCopy}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium shadow-sm transition-colors ${
        disabled
          ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400"
          : "border-zinc-200 bg-white/80 text-zinc-800 hover:border-amber-300 hover:bg-white"
      }`}
    >
      <Copy className="h-3.5 w-3.5" />
      <span>
        {disabled ? "暂无图片" : copied ? "Copied!" : "复制接口"}
      </span>
    </motion.button>
  );
}

function formatCount(count) {
  if (!count || Number.isNaN(count)) return "0";
  return count.toString();
}

export default function Home() {
  const [pcCount, setPcCount] = useState(0);
  const [peCount, setPeCount] = useState(0);
  const [previewKey, setPreviewKey] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchCounts() {
      try {
        const [pcRes, peRes] = await Promise.all([
          fetch("/api/random?type=pc&json=true"),
          fetch("/api/random?type=pe&json=true"),
        ]);

        if (cancelled) return;

        if (pcRes.ok) {
          const pcData = await pcRes.json();
          setPcCount(pcData.count || 0);
        } else {
          setPcCount(0);
        }

        if (peRes.ok) {
          const peData = await peRes.json();
          setPeCount(peData.count || 0);
        } else {
          setPeCount(0);
        }
      } catch {
        if (!cancelled) {
          setPcCount(0);
          setPeCount(0);
        }
      }
    }

    fetchCounts();

    return () => {
      cancelled = true;
    };
  }, []);

  const subtitle = useTypewriter(
    "Furry Random Picture API Service",
    90,
  );

  const hasPcImages = pcCount > 0;
  const hasPeImages = peCount > 0;
  const hasAnyImages = hasPcImages || hasPeImages;

  const refreshPreview = () => {
    setImageLoaded(false);
    setPreviewKey((prev) => prev + 1);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-zinc-50 via-zinc-50 to-zinc-100 text-zinc-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(241,245,249,0.9),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(248,250,252,0.9),_transparent_65%)]" />
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col px-5 pb-16 pt-10 lg:px-10 lg:pb-20 lg:pt-16"
      >
        <motion.header
          variants={itemVariants}
          className="mb-16 flex items-center justify-between gap-4 border-b border-zinc-200/70 pb-5 lg:mb-20 lg:gap-6 lg:pb-6"
        >
          <div className="flex items-center gap-4 lg:gap-6">
            <div className="relative">
              <span className="ojss-heading-display text-[11px] uppercase tracking-[0.4em] text-zinc-800">
                OJSS
              </span>
              <span className="pointer-events-none absolute -bottom-1 left-0 h-px w-11 bg-gradient-to-r from-amber-300 to-transparent" />
            </div>
            <div className="hidden flex-col text-[11px] text-zinc-500 sm:flex">
              <span className="uppercase tracking-[0.18em]">
                Open JSON Service System
              </span>
              <span className="mt-1 font-mono text-[10px] text-zinc-400">
                {subtitle}
              </span>
            </div>
          </div>
          <a
            href="https://blog.6uu.us"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-zinc-800 shadow-sm backdrop-blur transition hover:border-zinc-900 hover:bg-white"
          >
            <Github className="h-4 w-4" />
            <span>blog.6uu.us</span>
          </a>
        </motion.header>

        <motion.section
          variants={itemVariants}
          id="overview"
          className="grid flex-1 grid-rows-[auto_auto] gap-10 md:gap-14 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)] md:grid-rows-1 md:items-center lg:gap-16"
        >
          <div className="mx-auto w-full max-w-[340px] space-y-7 text-left sm:mx-0 sm:max-w-none">
            <p className="ojss-heading-display text-xs uppercase tracking-[0.32em] text-zinc-500">
              Furry Random Picture Archive
            </p>
            <h1 className="ojss-heading-display text-[2rem] leading-none tracking-tight text-zinc-900 sm:text-[2.6rem] lg:text-[3.5rem]">
              <span className="block">一页服务，</span>
              <span className="mt-2 block text-amber-700/80">
                安静托起一张插画
              </span>
            </h1>
            <p className="max-w-sm text-xs leading-relaxed text-zinc-600 sm:text-sm">
              OJSS 把随机插画当作一个安静的背景语气词，而不是页面主角。
              你只需请求一个端点，其余交给系统决定。
            </p>
            <section id="api" className="mt-8 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-zinc-500">
                Base Endpoint
              </p>
              <div className="flex flex-wrap items-center gap-3 justify-start">
                <div className="flex-1 rounded-2xl border border-zinc-200 bg-white/90 px-4 py-3 text-[11px] text-zinc-700 shadow-[0_14px_40px_rgba(15,23,42,0.04)]">
                  <p className="font-mono text-[11px] text-zinc-900">
                    /api/random
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-500">
                    自动判断 PC / 移动端，仅返回一张合适的插画。
                  </p>
                </div>
                <CopyButton text="/api/random" disabled={!hasAnyImages} />
              </div>
              {!hasAnyImages && (
                <p className="text-[11px] text-zinc-500">
                  当前尚未检测到图片，请将素材放入 public/images/pc 与
                  public/images/pe 后刷新页面。
                </p>
              )}
            </section>
            <div className="mt-6 grid gap-3 text-[11px] text-zinc-600 sm:grid-cols-3">
              <div className="rounded-2xl border border-zinc-200 bg-white/90 px-3 py-2.5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.05)]">
                <p className="font-mono text-[11px] text-zinc-800">
                  一次接入，多端适配
                </p>
                <p className="mt-1 leading-relaxed">
                  同一个接口服务桌面与移动端，不必区分资源域名。
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white/90 px-3 py-2.5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.05)]">
                <p className="font-mono text-[11px] text-zinc-800">
                  轻量 API 习惯
                </p>
                <p className="mt-1 leading-relaxed">
                  以 307 重定向为主，必要时再切换到 JSON 元数据。
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white/90 px-3 py-2.5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.05)]">
                <p className="font-mono text-[11px] text-zinc-800">
                  安静、不打扰
                </p>
                <p className="mt-1 leading-relaxed">
                  适合藏在背景图层，为页面增加一句轻声对白。
                </p>
              </div>
            </div>
          </div>
          <motion.div
            variants={itemVariants}
            className="relative mt-8 h-auto md:h-[340px] lg:mt-4 lg:h-[400px]"
          >
            <div className="mx-auto h-[320px] w-full max-w-md rounded-[2.4rem] border border-zinc-200/80 bg-white/80 shadow-[0_18px_50px_rgba(15,23,42,0.08)] md:absolute md:inset-y-3 md:right-0 md:h-auto md:mx-0">
              <div className="flex h-full flex-col justify-between rounded-[2.3rem] bg-gradient-to-br from-zinc-50 via-white to-zinc-100 px-6 py-5">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-600">
                    RANDOM ILLUSTRATION
                  </span>
                  {hasAnyImages && (
                    <span className="rounded-full border border-zinc-200 bg-white/80 px-2 py-0.5 text-[10px] text-zinc-700">
                      {formatCount(pcCount + peCount)} in pool
                    </span>
                  )}
                </div>
                <div className="relative mt-5 flex-1 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-50/80">
                  {hasAnyImages ? (
                    <div className="group relative h-full w-full">
                      <motion.img
                        key={previewKey}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{
                          opacity: imageLoaded ? 1 : 0,
                          scale: imageLoaded ? 1 : 1.05,
                        }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        src={`/api/random?type=pc&t=${previewKey}`}
                        alt="Random illustration preview"
                        className="h-full w-full object-cover"
                        onLoad={() => setImageLoaded(true)}
                      />
                      {!imageLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center bg-zinc-50/50">
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-200 border-t-zinc-400" />
                        </div>
                      )}
                      <button
                        onClick={refreshPreview}
                        className="absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/20 p-2 text-white backdrop-blur-md transition-all hover:bg-black/40 active:scale-95"
                        title="换一张"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="px-6 text-center text-[11px] text-zinc-400">
                        一张插画会出现在这里，但 OJSS 始终在背景。
                      </p>
                    </div>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between text-[10px] text-zinc-400">
                  <span className="truncate">OJSS · one JSON, one silent story.</span>
                  <span className="hidden font-mono text-[10px] text-zinc-500 sm:inline">
                    /api/random?type=ua
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.section>
        <motion.section
          variants={itemVariants}
          id="usage"
          className="mt-14 space-y-4 text-[11px] text-zinc-600 sm:mt-16 lg:mt-20"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white/90 px-3.5 py-3.5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.05)]">
              <p className="font-mono text-[11px] text-zinc-800">type=pc</p>
              <p className="mt-1 text-[10px]">桌面端横向插画。</p>
              <p className="mt-2 text-[10px] text-zinc-500">
                {hasPcImages
                  ? `当前收录：${formatCount(pcCount)} 张`
                  : "尚未添加图片"}
              </p>
              <div className="mt-2">
                <CopyButton
                  text="/api/random?type=pc"
                  disabled={!hasPcImages}
                />
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white/90 px-3.5 py-3.5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.05)]">
              <p className="font-mono text-[11px] text-zinc-800">type=pe</p>
              <p className="mt-1 text-[10px]">移动端竖向插画。</p>
              <p className="mt-2 text-[10px] text-zinc-500">
                {hasPeImages
                  ? `当前收录：${formatCount(peCount)} 张`
                  : "尚未添加图片"}
              </p>
              <div className="mt-2">
                <CopyButton
                  text="/api/random?type=pe"
                  disabled={!hasPeImages}
                />
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white/90 px-3.5 py-3.5 transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.05)]">
              <p className="font-mono text-[11px] text-zinc-800">
                type=ua&json=true
              </p>
              <p className="mt-1 text-[10px]">自动判断设备，并返回元数据。</p>
              <p className="mt-2 text-[10px] text-zinc-500">
                {hasAnyImages
                  ? `总计：${formatCount(pcCount + peCount)} 张`
                  : "尚未添加图片"}
              </p>
              <div className="mt-2">
                <CopyButton
                  text="/api/random?type=ua&json=true"
                  disabled={!hasAnyImages}
                />
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 px-4 py-3 text-[11px] text-zinc-700">
            <p className="font-mono text-[11px] text-zinc-800">
              返回示例（json=true）
            </p>
            <div className="mt-2 overflow-x-auto rounded-xl bg-white/80 px-3 py-2 font-mono text-[10px] leading-relaxed text-zinc-600">
              {`{
  "type": "ua",
  "url": "https://example.com/image.jpg",
  "width": 1920,
  "height": 1080,
  "count": ${formatCount(pcCount + peCount)}
}`}
            </div>
          </div>
        </motion.section>
      </motion.div>
    </main>
  );
}
