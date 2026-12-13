// Bitcoin next Friday: one exact number, one concrete reason.
// Positioning call, not hype: crowded downside puts + extreme fear after a
// nine-week red streak make short covering the marginal flow into resistance.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const call =
  "BTC $48,900 next Friday: nine red weeks, fear at 7, and crowded Dec. 25 " +
  "downside puts leave short covering as the marginal flow into $50k resistance.";

function validate(text: string): void {
  if (text.length < 1 || text.length > 160) {
    throw new Error(`entry must be 1-160 chars, got ${text.length}`);
  }
  const figures = text.match(/\$\d{2},\d{3}/g) ?? [];
  if (figures.length !== 1) throw new Error(`expected one exact figure, got ${figures.length}`);
  if (!text.includes("next Friday")) throw new Error("call must be dated to next Friday");
}

validate(call);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", call, "utf8");
const back = readFileSync("/output/entry.txt", "utf8");
if (back !== call) throw new Error("readback mismatch");
console.log(`wrote ${call.length} chars to /output/entry.txt`);
