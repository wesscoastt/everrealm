// The introduction desk for Gulf Heat (wesscoastt.win/gulf-heat-play), the owner's racing game (owner 2027-01-01:
// "everrealm and wesscoastt.win run off their own stuff if you wanna use that as a server"). Its players connect
// straight to each other; before they can, two browsers have to swap a few notes, and this passes them on by
// name. It has nothing to do with the realm: no accounts, no characters, nothing read, kept or logged.
//
// wss://<realm>/gulf-heat?id=<name>&token=<random>     (the message shapes are those of a PeerJS server)
//   to a game:    { type: 'OPEN' } | { type: 'ID-TAKEN' } | { type, src, payload } | { type: 'EXPIRE', src }
//   from a game:  { type: 'OFFER' | 'ANSWER' | 'CANDIDATE', dst, payload } | { type: 'HEARTBEAT' }

export const DESK_PATH = '/gulf-heat';
const NAME = /^(gulfheat\d{1,3}-[A-Z0-9]{6}|gh-[A-Z0-9]{12})$/;
const FROM = /^(https:\/\/(www\.)?wesscoastt\.(win|github\.io)|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const MAX_ALL = 400, MAX_IP = 24, MAX_NOTE = 24_000, BURST = 240, PER_SECOND = 12;

export function deskInit() {
  /** name -> { ws, token } */
  const who = new Map();
  const perIp = new Map();
  const say = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };

  /** Takes the connection if it's for the desk. True when it was, whether or not it was let in. */
  function take(ws, req) {
    let url;
    try { url = new URL(req.url, 'http://x'); } catch { return false; }
    if (url.pathname !== DESK_PATH) return false;
    ws.on('error', () => {});
    const id = url.searchParams.get('id') ?? '', token = (url.searchParams.get('token') ?? '').slice(0, 40);
    const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() ?? req.socket.remoteAddress;
    const here = perIp.get(ip) ?? 0;
    if (!NAME.test(id) || !token || !FROM.test(req.headers.origin ?? '') || who.size >= MAX_ALL || here >= MAX_IP) { ws.close(1008); return true; }
    const old = who.get(id);
    if (old && old.token !== token) { say(ws, { type: 'ID-TAKEN' }); ws.close(1000); return true; }
    perIp.set(ip, here + 1);
    who.set(id, { ws, token });
    old?.ws.close(1000); // (the same game back again after losing its line)
    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });
    let left = BURST, at = Date.now();
    ws.on('message', (raw) => {
      const now = Date.now();
      left = Math.min(BURST, left + ((now - at) / 1000) * PER_SECOND) - 1;
      at = now;
      if (left < 0 || raw.length > MAX_NOTE) return ws.close(1008);
      let m;
      try { m = JSON.parse(raw.toString()); } catch { return; }
      if (!m || !['OFFER', 'ANSWER', 'CANDIDATE'].includes(m.type) || typeof m.dst !== 'string') return;
      const to = who.get(m.dst);
      if (to) say(to.ws, { type: m.type, src: id, payload: m.payload });
      else if (m.type === 'OFFER') say(ws, { type: 'EXPIRE', src: m.dst });
    });
    ws.on('close', () => {
      const n = (perIp.get(ip) ?? 1) - 1;
      if (n > 0) perIp.set(ip, n); else perIp.delete(ip);
      if (who.get(id)?.ws === ws) who.delete(id);
    });
    say(ws, { type: 'OPEN' });
    return true;
  }
  return { take };
}
