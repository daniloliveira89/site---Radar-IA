// Clock-based AI API pricing, converted to Spain time (Europe/Madrid).
// Single source of truth for the AI hours guide section and its tests.

export type Season = 'winter' | 'summer';
export type DayType = 'weekday' | 'weekend';
export type Tone = 'full' | 'discount' | 'premium' | 'flat';

export type ClockHour = {hour: number; peak: boolean; factor: 1 | 0.5};
export type Zone = {start: number; end: number; peak: boolean};
export type PeakWindow = {start: number; end: number};

/** Date shown as "checked on" for the provider comparison. */
export const HOURS_CHECKED_AT = '2026-12-19';

/** DeepSeek API peak windows, in minutes from midnight UTC, Monday to Friday. */
export const DEEPSEEK_PEAK_UTC: ReadonlyArray<PeakWindow> = [
  {start: 1 * 60, end: 4 * 60},
  {start: 6 * 60, end: 10 * 60},
];

export const DEEPSEEK_PRICING_URL = 'https://api-docs.deepseek.com/quick_start/pricing';

export const MADRID_TZ = 'Europe/Madrid';

/**
 * Editorial estimate of general AI demand by Spain clock hour (0–23), not a measurement.
 * It combines the European and American working days; the overlap in the Spanish
 * late afternoon tends to be the busiest window. Used only for the weekday bar chart.
 */
export const AI_DEMAND_ESTIMATE: ReadonlyArray<number> = [
  35, 25, 18, 15, 15, 18, 25, 35, 50, 65, 75, 82,
  80, 78, 82, 92, 100, 98, 90, 80, 72, 65, 55, 45,
];

const isUtcWeekday = (date: Date) => date.getUTCDay() >= 1 && date.getUTCDay() <= 5;

/** Official DeepSeek rule: weekdays 01:00–04:00 and 06:00–10:00 UTC are peak; everything else is off-peak. */
export function isDeepSeekPeak(date: Date): boolean {
  if (!isUtcWeekday(date)) return false;
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  return DEEPSEEK_PEAK_UTC.some(w => minutes >= w.start && minutes < w.end);
}

/** Offset of Europe/Madrid for a given instant: 60 minutes (CET) or 120 minutes (CEST). */
export function spainOffsetMinutes(date: Date): 60 | 120 {
  const part = new Intl.DateTimeFormat('en-US', {timeZone: MADRID_TZ, timeZoneName: 'longOffset'})
    .formatToParts(date)
    .find(p => p.type === 'timeZoneName')?.value ?? '';
  const match = part.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) return 60;
  const total = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === '-' ? 60 : total === 120 ? 120 : 60;
}

/** Day of week (0 = Sunday) on the Spanish calendar for a given instant. */
export function spainWeekday(date: Date): number {
  return new Date(date.getTime() + spainOffsetMinutes(date) * 60_000).getUTCDay();
}

/** Saturday or Sunday in Spain, which is off-peak all day for DeepSeek. */
export function isSpainWeekend(date: Date): boolean {
  const day = spainWeekday(date);
  return day === 0 || day === 6;
}

/** 'summer' while Spain observes daylight saving time (CEST, UTC+2); otherwise 'winter' (CET, UTC+1). */
export function seasonForDate(date: Date): Season {
  return spainOffsetMinutes(date) === 120 ? 'summer' : 'winter';
}

/**
 * 24 local clock hours in Spain for a typical weekday or weekend in the chosen season.
 * Built by converting each Madrid wall-clock hour to its UTC instant and applying the official UTC rule,
 * so the chart can never drift from the rule above. DST change days are represented by regular days.
 */
export function spainDaySchedule(season: Season, dayType: DayType): ClockHour[] {
  const offset = season === 'winter' ? 60 : 120;
  // Representative regular dates: Wed/Sat in January (CET) and Wed/Sat in July (CEST), 2026.
  const [year, month, day] = season === 'winter'
    ? dayType === 'weekday' ? [2026, 0, 14] : [2026, 0, 17]
    : dayType === 'weekday' ? [2026, 6, 15] : [2026, 6, 18];
  return Array.from({length: 24}, (_, hour) => {
    const utc = new Date(Date.UTC(year, month, day, hour) - offset * 60_000);
    const peak = isDeepSeekPeak(utc);
    return {hour, peak, factor: peak ? 1 : 0.5};
  });
}

/** Group consecutive hours with the same status into ranges; `end` is exclusive and may be 24. */
export function scheduleZones(hours: ReadonlyArray<ClockHour>): Zone[] {
  const zones: Zone[] = [];
  for (const {hour, peak} of hours) {
    const last = zones[zones.length - 1];
    if (last && last.peak === peak && last.end === hour) last.end = hour + 1;
    else zones.push({start: hour, end: hour + 1, peak});
  }
  return zones;
}

/** Next instant (whole minute) when DeepSeek switches between peak and off-peak, looking up to 10 days ahead. */
export function nextDeepSeekChange(now: Date): {at: Date; toPeak: boolean} {
  const current = isDeepSeekPeak(now);
  let time = Math.floor(now.getTime() / 60_000) * 60_000 + 60_000;
  for (let step = 0; step < 60 * 24 * 10; step++, time += 60_000) {
    const peak = isDeepSeekPeak(new Date(time));
    if (peak !== current) return {at: new Date(time), toPeak: peak};
  }
  throw new Error('No DeepSeek price transition found within ten days.');
}

export type ProviderRate = {
  label: string;
  labelPt: string;
  value?: string;
  tone: Tone;
};

export type ProviderGuide = {
  id: string;
  company: string;
  name: string;
  clock: boolean;
  lead: string;
  leadPt: string;
  rows: ProviderRate[];
  note: string;
  notePt: string;
  source: string;
  sourceLabel: string;
  sourceLabelPt: string;
};

/** Editorial snapshot of official pricing pages checked on HOURS_CHECKED_AT. */
export const PROVIDER_GUIDES: ReadonlyArray<ProviderGuide> = [
  {
    id: 'deepseek',
    company: 'DeepSeek',
    name: 'DeepSeek API',
    clock: true,
    lead: 'The only major API we checked with a clock-based price. Off-peak costs half of the peak rate.',
    leadPt: 'O único grande API que verificamos com preço por horário. Fora de pico custa metade do preço de pico.',
    rows: [
      {label: 'Peak (full price)', labelPt: 'Pico (preço cheio)', value: '100%', tone: 'full'},
      {label: 'Off-peak', labelPt: 'Fora de pico', value: '50%', tone: 'discount'},
      {label: 'Weekends & Chinese public holidays', labelPt: 'Fins de semana e feriados na China', value: '50%', tone: 'discount'},
    ],
    note: 'Peak: 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday, excluding Chinese public holidays.',
    notePt: 'Pico: 01:00–04:00 e 06:00–10:00 UTC, de segunda a sexta, exceto feriados públicos na China.',
    source: DEEPSEEK_PRICING_URL,
    sourceLabel: 'DeepSeek official pricing',
    sourceLabelPt: 'Tabela oficial do DeepSeek',
  },
  {
    id: 'openai',
    company: 'OpenAI',
    name: 'OpenAI API',
    clock: false,
    lead: 'The Standard price is the same at any hour. Savings depend on the processing mode, not on the clock.',
    leadPt: 'O preço Standard é o mesmo a qualquer hora. O desconto depende do modo de processamento, não do relógio.',
    rows: [
      {label: 'Standard (interactive use)', labelPt: 'Standard (uso interativo)', value: '100%', tone: 'full'},
      {label: 'Batch API', labelPt: 'Batch API', value: '−50%', tone: 'discount'},
      {label: 'Background: 2h / 8h window', labelPt: 'Background: janela de 2h / 8h', value: '−30% / −40%', tone: 'discount'},
    ],
    note: 'Fast and Ultrafast modes cost more. Discounted background windows are in public beta on selected models.',
    notePt: 'Fast e Ultrafast custam mais caro. As janelas de background com desconto estão em beta público em modelos selecionados.',
    source: 'https://platform.openai.com/docs/pricing',
    sourceLabel: 'OpenAI official pricing',
    sourceLabelPt: 'Tabela oficial da OpenAI',
  },
  {
    id: 'anthropic',
    company: 'Anthropic',
    name: 'Claude API',
    clock: false,
    lead: 'Standard rates do not change by time of day. Batch processing halves the token price.',
    leadPt: 'As tarifas Standard não mudam com o horário. O processamento em lote reduz o preço dos tokens pela metade.',
    rows: [
      {label: 'Standard', labelPt: 'Standard', value: '100%', tone: 'full'},
      {label: 'Batch API', labelPt: 'Batch API', value: '−50%', tone: 'discount'},
      {label: 'Fast mode', labelPt: 'Fast mode', tone: 'premium'},
    ],
    note: 'Chat subscriptions (Pro, Max) have a fixed monthly price.',
    notePt: 'Assinaturas de chat (Pro, Max) têm preço mensal fixo.',
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    sourceLabel: 'Anthropic official pricing',
    sourceLabelPt: 'Tabela oficial da Anthropic',
  },
  {
    id: 'google',
    company: 'Google',
    name: 'Gemini API',
    clock: false,
    lead: 'The Standard price is flat across the day. Batch and Flex cut the rate in half; Priority costs more.',
    leadPt: 'O preço Standard é fixo ao longo do dia. Batch e Flex reduzem a tarifa pela metade; Priority custa mais caro.',
    rows: [
      {label: 'Standard', labelPt: 'Standard', value: '100%', tone: 'full'},
      {label: 'Batch API', labelPt: 'Batch API', value: '−50%', tone: 'discount'},
      {label: 'Flex', labelPt: 'Flex', value: '−50%', tone: 'discount'},
      {label: 'Priority', labelPt: 'Priority', tone: 'premium'},
    ],
    note: 'No clock-based discount is published for the Gemini API.',
    notePt: 'Não há desconto por horário publicado para a Gemini API.',
    source: 'https://ai.google.dev/gemini-api/docs/pricing',
    sourceLabel: 'Google Gemini official pricing',
    sourceLabelPt: 'Tabela oficial do Google Gemini',
  },
];
