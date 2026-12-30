// A person's own file with their character in it: saved to this computer, and brought back from it on this one or any other.
import { shelf, exportText, importText } from '../meta/profile.js';
/** Give the character to the browser as a file; it lands where downloads land. */
export function keep(P) {
  const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'), a = document.createElement('a'), url = URL.createObjectURL(new Blob([exportText(P)], { type: 'text/plain' }));
  a.href = url; a.download = `${P.name.replace(/[^\p{L}\p{N}]+/gu, '_')} ${day}.shz.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 9000); return `Saved as a file: look in your downloads.`;
}
/** Take a file's text in. A character that is here already and has played on since then is not set back. */
export function take(t) { const Q = importText(t || ''); if (!Q) return 'That is not a saved character.'; const old = shelf.get(Q.id); if (old && (old.at || 0) > (Q.at || 0)) return `${Q.name} here is newer than the file. Nothing changed.`; shelf.merge([Q]); return `${Q.name} is here.`; }
/** Ask for the file. Browsers only open their window after a click, a tap or a key: a controller alone cannot. */
export function bring(say) {
  if (navigator.userActivation && !navigator.userActivation.isActive) { say('Click this one with the mouse, or tap it.'); return; }
  const f = document.createElement('input'); f.type = 'file'; f.accept = '.txt,text/plain'; f.onchange = () => { f.files[0]?.text().then((t) => say(take(t)), () => say('That file cannot be read.')); }; f.click();
}
