// Reads what a program printed in a terminal, where codes in the text say which color comes next.
const TONES = { 1: 'strong', 90: 'dim', 31: 'bad', 32: 'good', 33: 'warn' };

/** Returns the lines of a recording, each as pieces of { text, tones }. */
export function readAnsi(recording) {
  let tones = [];
  return recording.split('\n').map((line) => {
    const pieces = [];
    line.split(/\x1b\[([\d;]*)m/).forEach((it, i) => {
      if (i % 2) tones = it.split(';').map((code) => TONES[Number(code)]).filter(Boolean);
      else if (it) pieces.push({ text: it, tones });
    });
    return pieces;
  });
}

/** How long something took, in words. */
export const inWords = (seconds) => (seconds < 60 ? `${seconds} seconds` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`);
