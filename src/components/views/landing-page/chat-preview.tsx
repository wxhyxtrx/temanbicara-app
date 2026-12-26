import React from "react";
import { ArrowUp, Mic, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

const WAVE = [8, 14, 22, 12, 18, 26, 16, 10, 20, 24, 12, 18, 8, 14, 20, 10, 16, 8];

function Bubble({ mine, delay, className, children }: { mine?: boolean; delay: number; className?: string; children: React.ReactNode }) {
  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        "chat-bubble w-fit max-w-[80%] rounded-2xl px-4 py-3",
        mine
          ? "self-end rounded-br-sm bg-teal-700 text-white"
          : "self-start rounded-bl-sm bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-50",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Contoh ruang sesi di hero. Hanya gambaran: tidak ada bagian yang bisa ditekan. */
export function ChatPreview() {
  return (
    <figure className="w-full lg:w-[460px] xl:w-[520px] shrink-0">
      <div
        role="img"
        aria-label="Contoh ruang sesi: pasien bercerita susah tidur, psikolog bertanya sejak kapan, lalu pasien membalas dengan pesan suara."
        className="overflow-hidden rounded-3xl border border-slate-300 bg-white shadow-[0_20px_48px_-12px_rgb(15_23_42/0.12)] dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-300 px-5 py-4 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-teal-50 font-poppins text-lg font-bold text-teal-700 dark:bg-teal-950 dark:text-teal-400">
              P
            </span>
            <div>
              <p className="font-bold">Psikolog</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Izin praktik sudah diperiksa</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-bold tabular-nums text-teal-700 dark:text-teal-400">38:12</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">tersisa</p>
          </div>
        </div>

        <Reveal threshold={0.7} className="chat-list flex flex-col gap-3 px-5 pt-5 pb-3">
          <Bubble mine delay={400}>Akhir-akhir ini susah tidur. Kepala rasanya penuh terus.</Bubble>
          <Bubble delay={1300}>Terima kasih sudah cerita. Sejak kapan mulai terasa seperti itu?</Bubble>
          <Bubble mine delay={2300} className="flex items-center gap-3">
            <Play size={18} fill="currentColor" />
            <span className="flex h-7 items-center gap-[3px]">
              {WAVE.map((height, i) => (
                <span key={i} className="w-[3px] rounded-full bg-white" style={{ height }} />
              ))}
            </span>
            <span className="text-sm font-semibold tabular-nums">0:24</span>
          </Bubble>
          <Bubble delay={3300} className="py-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            Sedang mengetik
          </Bubble>
        </Reveal>

        <div className="flex gap-2 px-4 pt-3 pb-4">
          <span className="flex h-12 flex-1 items-center rounded-xl border border-slate-300 px-4 text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Tulis pesan
          </span>
          <span className="flex size-12 items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700">
            <Mic size={22} />
          </span>
          <span className="flex size-12 items-center justify-center rounded-xl bg-teal-700 text-white">
            <ArrowUp size={22} />
          </span>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-sm text-slate-600 dark:text-slate-300">
        Contoh tampilan ruang sesi. Bukan percakapan asli.
      </figcaption>
    </figure>
  );
}
