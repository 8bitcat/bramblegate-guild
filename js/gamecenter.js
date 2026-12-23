// Budbäraren till Game Center (tillägget GameCenter i app-skalet, ios-linux/mall/GameCenterPlugin.swift). Spelet väntar
// aldrig på svar. Budbäraren minns vad som är lämnat, så att en bragd skickas en gång och en topplista bara vid rekord.
import { gcAchievements, gcScores } from './mal.js';

const MINNE = 'bramblegate.gc';
class Budbarare {
  constructor() {
    let m = null; try { m = JSON.parse(localStorage.getItem(MINNE)); } catch { /* börjar om */ }
    this.lamnat = { done: m?.done || [], best: m?.best || {} }; this.inloggad = false; this.paVag = null;
  }
  get tillagg() { return window.__gcTest || (window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.GameCenter) || null; }
  minns() { try { localStorage.setItem(MINNE, JSON.stringify(this.lamnat)); } catch { /* fullt */ } }
  async fraga(metod, data) { try { return await this.tillagg?.[metod](data) ?? null; } catch { return null; } }
  async loggaIn() { this.inloggad = !!(await this.fraga('signIn'))?.inloggad; return this.lamna(); }
  // en tur åt gången
  lamna() { if (!this.inloggad) return null; return (this.paVag ??= this.tur().finally(() => { this.paVag = null; })); }
  async tur() {
    for (const id of gcAchievements().filter((b) => !this.lamnat.done.includes(b))) if ((await this.fraga('reportAchievement', { id, percent: 100 }))?.ok) { this.lamnat.done.push(id); this.minns(); }
    for (const [leaderboardId, score] of Object.entries(gcScores())) if (score > (this.lamnat.best[leaderboardId] || 0) && (await this.fraga('submitScore', { leaderboardId, score }))?.ok) { this.lamnat.best[leaderboardId] = score; this.minns(); }
  }
}
const bud = new Budbarare();

export const gcAvailable = () => !!bud.tillagg;
export const gcCheck = () => bud.lamna();
export function gcStart() {
  if (!bud.tillagg) return;
  setTimeout(() => bud.loggaIn(), 1500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !bud.inloggad) bud.loggaIn(); });
}
// öppnar Game Center → 'ok', 'login' (spelaren behöver logga in i Inställningar) eller 'none'
export async function gcShow() {
  if (!bud.tillagg) return 'none';
  const svar = await bud.fraga('show');
  setTimeout(() => bud.loggaIn(), 4000);
  return svar && svar.ok === false && svar.inloggad === false ? 'login' : 'ok';
}
