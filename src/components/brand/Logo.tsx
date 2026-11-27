/**
 * Varumärkeselement för Min Odling.
 *
 * Ordbilden är äkta vektorbanor utdragna ur Poppins Bold – inte en spårad
 * bild och inte live-text. Den blir därför knivskarp i alla storlekar,
 * har transparent bakgrund och kräver inget laddat typsnitt.
 */

type Tone = "default" | "inverse";

const WORDMARK_VIEWBOX = "42 -821 5423 1116";

const TONES: Record<Tone, { min: string; odling: string }> = {
  // Bento: bläck + mossgrönt på ljust, kräm + persika på mörkt
  default: { min: "#1c2a20", odling: "#4a7c59" },
  inverse: { min: "#f4f1e6", odling: "#ffd0b8" },
};

/** Groddmärket – används som favicon, app-ikon och bredvid ordbilden. */
export function BrandMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect width="100" height="100" rx="28" fill="#4a7c59" />
      <path d="M50 84 V50" stroke="#f4f1e6" strokeWidth="10" strokeLinecap="round" />
      <path d="M51 58C51 38 40 22 20 18C16 40 29 55 51 58Z" fill="#f4f1e6" />
      <path d="M49 58C49 38 60 22 80 18C84 40 71 55 49 58Z" fill="#ffd0b8" />
    </svg>
  );
}

/** Enbart ordbilden "Min Odling". */
export function Wordmark({ tone = "default", className = "h-5" }: { tone?: Tone; className?: string }) {
  const c = TONES[tone];
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} role="img" aria-label="Min Odling">
      <g fill={c.min}><path d="M857.0 -702V0H686.0V-421L529.0 0H391.0L233.0 -422V0H62.0V-702H264.0L461.0 -216L656.0 -702Z" /><path d="M964.0 -708Q964.0 -748 992.5 -774.5Q1021.0 -801 1066.0 -801Q1110.0 -801 1138.5 -774.5Q1167.0 -748 1167.0 -708Q1167.0 -669 1138.5 -642.5Q1110.0 -616 1066.0 -616Q1021.0 -616 992.5 -642.5Q964.0 -669 964.0 -708ZM1151.0 -558V0H980.0V-558Z" /><path d="M1830.0 -326V0H1660.0V-303Q1660.0 -359 1631.0 -390.0Q1602.0 -421 1553.0 -421Q1504.0 -421 1475.0 -390.0Q1446.0 -359 1446.0 -303V0H1275.0V-558H1446.0V-484Q1472.0 -521 1516.0 -542.5Q1560.0 -564 1615.0 -564Q1713.0 -564 1771.5 -500.5Q1830.0 -437 1830.0 -326Z" /></g>
      <g fill={c.odling}><path d="M2132.0 -353Q2132.0 -456 2180.5 -538.0Q2229.0 -620 2311.5 -666.0Q2394.0 -712 2493.0 -712Q2592.0 -712 2674.5 -666.0Q2757.0 -620 2804.5 -538.0Q2852.0 -456 2852.0 -353Q2852.0 -250 2804.0 -167.5Q2756.0 -85 2674.0 -39.0Q2592.0 7 2493.0 7Q2394.0 7 2311.5 -39.0Q2229.0 -85 2180.5 -167.5Q2132.0 -250 2132.0 -353ZM2678.0 -353Q2678.0 -446 2627.5 -501.5Q2577.0 -557 2493.0 -557Q2408.0 -557 2357.5 -502.0Q2307.0 -447 2307.0 -353Q2307.0 -260 2357.5 -204.5Q2408.0 -149 2493.0 -149Q2577.0 -149 2627.5 -205.0Q2678.0 -261 2678.0 -353Z" /><path d="M3159.0 -566Q3214.0 -566 3259.5 -543.0Q3305.0 -520 3331.0 -481V-740H3502.0V0H3331.0V-80Q3307.0 -40 3262.5 -16.0Q3218.0 8 3159.0 8Q3090.0 8 3034.0 -27.5Q2978.0 -63 2945.5 -128.5Q2913.0 -194 2913.0 -280Q2913.0 -366 2945.5 -431.0Q2978.0 -496 3034.0 -531.0Q3090.0 -566 3159.0 -566ZM3209.0 -417Q3158.0 -417 3122.5 -380.5Q3087.0 -344 3087.0 -280Q3087.0 -216 3122.5 -178.5Q3158.0 -141 3209.0 -141Q3260.0 -141 3295.5 -178.0Q3331.0 -215 3331.0 -279Q3331.0 -343 3295.5 -380.0Q3260.0 -417 3209.0 -417Z" /><path d="M3797.0 -740V0H3626.0V-740Z" /><path d="M3905.0 -708Q3905.0 -748 3933.5 -774.5Q3962.0 -801 4007.0 -801Q4051.0 -801 4079.5 -774.5Q4108.0 -748 4108.0 -708Q4108.0 -669 4079.5 -642.5Q4051.0 -616 4007.0 -616Q3962.0 -616 3933.5 -642.5Q3905.0 -669 3905.0 -708ZM4092.0 -558V0H3921.0V-558Z" /><path d="M4771.0 -326V0H4601.0V-303Q4601.0 -359 4572.0 -390.0Q4543.0 -421 4494.0 -421Q4445.0 -421 4416.0 -390.0Q4387.0 -359 4387.0 -303V0H4216.0V-558H4387.0V-484Q4413.0 -521 4457.0 -542.5Q4501.0 -564 4556.0 -564Q4654.0 -564 4712.5 -500.5Q4771.0 -437 4771.0 -326Z" /><path d="M5274.0 -479V-558H5445.0V-1Q5445.0 76 5414.5 138.5Q5384.0 201 5321.5 238.0Q5259.0 275 5166.0 275Q5042.0 275 4965.0 216.5Q4888.0 158 4877.0 58H5046.0Q5054.0 90 5084.0 108.5Q5114.0 127 5158.0 127Q5211.0 127 5242.5 96.5Q5274.0 66 5274.0 -1V-80Q5249.0 -41 5205.0 -16.5Q5161.0 8 5102.0 8Q5033.0 8 4977.0 -27.5Q4921.0 -63 4888.5 -128.5Q4856.0 -194 4856.0 -280Q4856.0 -366 4888.5 -431.0Q4921.0 -496 4977.0 -531.0Q5033.0 -566 5102.0 -566Q5161.0 -566 5205.5 -542.0Q5250.0 -518 5274.0 -479ZM5152.0 -417Q5101.0 -417 5065.5 -380.5Q5030.0 -344 5030.0 -280Q5030.0 -216 5065.5 -178.5Q5101.0 -141 5152.0 -141Q5203.0 -141 5238.5 -178.0Q5274.0 -215 5274.0 -279Q5274.0 -343 5238.5 -380.0Q5203.0 -417 5152.0 -417Z" /></g>
    </svg>
  );
}

/** Märke + ordbild. Standardlogotypen i navigering och sidfot. */
export function Logo({
  tone = "default",
  showMark = true,
  className = "",
  wordmarkClassName = "h-5",
}: {
  tone?: Tone;
  showMark?: boolean;
  className?: string;
  wordmarkClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {showMark && <BrandMark className="h-8 w-8 shrink-0" />}
      <Wordmark tone={tone} className={`w-auto shrink-0 ${wordmarkClassName}`} />
    </span>
  );
}
