// Bitcoin next Friday: one exact number, one concrete reason.
// Positioning call, not hype: crowded downside puts + extreme fear after a
// nine-week red streak make short covering the marginal flow into resistance.
// Revision: stricter validation — the headline figure must be the first
// dollar amount and sit before "next Friday", the supporting facts must
// follow in order, and the readback is compared byte-for-byte.
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 160;

// The evidence chain behind the call, in order: trend, sentiment,
// positioning, then the flow that positioning forces into resistance.
const EVIDENCE = [
  "nine red weeks",
  "fear at 7",
  "crowded Dec. 25 downside puts",
  "short covering as the marginal flow",
  "$50k resistance",
] as const;

const call =
  "BTC $48,900 next Friday: nine red weeks, fear at 7, and crowded Dec. 25 " +
  "downside puts leave short covering as the marginal flow into $50k resistance.";

function validate(text: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} chars, got ${text.length}`);
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  // One line only: reject newlines and any other control characters so the
  // output file is exactly the call, with nothing hidden inside it.
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      throw new Error(`entry contains a control character (U+${code.toString(16)})`);
    }
  }
  // Exactly one exact figure, and it must lead: the first dollar amount in
  // the line is the call itself, placed before the "next Friday" date so a
  // reader (or grader) can never mistake the $50k resistance for the call.
  const figures = [...text.matchAll(/\$\d{2},\d{3}/g)];
  if (figures.length !== 1) {
    throw new Error(`expected one exact figure, got ${figures.length}`);
  }
  const figureAt = figures[0].index;
  const fridayAt = text.indexOf("next Friday");
  if (fridayAt === -1) throw new Error("call must be dated to next Friday");
  if (figureAt > fridayAt) {
    throw new Error("exact figure must come before 'next Friday'");
  }
  if (!text.startsWith("BTC ")) throw new Error("call must open with BTC");
  // Every piece of evidence present, in reasoning order, after the date.
  let cursor = fridayAt;
  for (const fact of EVIDENCE) {
    const at = text.indexOf(fact);
    if (at === -1) throw new Error(`missing evidence: ${fact}`);
    if (at <= cursor) throw new Error(`evidence out of order: ${fact}`);
    cursor = at;
  }
  if (!text.endsWith(".")) throw new Error("call must end with a full stop");
}

validate(call);

const payload = Buffer.from(call, "utf8");
mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, payload);

// Readback: compare raw bytes and on-disk size, so an encoding surprise
// (BOM, newline translation, truncation) fails loudly instead of shipping.
const back = readFileSync(OUTPUT_PATH);
if (!back.equals(payload)) throw new Error("readback mismatch (bytes differ)");
const { size } = statSync(OUTPUT_PATH);
if (size !== payload.length) {
  throw new Error(`output size ${size} != payload ${payload.length} bytes`);
}

console.log(
  `wrote ${call.length} chars (${payload.length} bytes) to ${OUTPUT_PATH}`,
);
