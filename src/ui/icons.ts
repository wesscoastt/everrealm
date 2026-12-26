import { IconSpec, ITEMS } from '../data/items';
import { armourIcon, offhandIcon, takeLater, thingIcon, weaponIcon } from './icons3d';

// Pixel-art icons painted at 32x32 and shown with image-rendering: pixelated.

const cache = new Map<string, string>();

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  const b = Math.min(255, Math.round((n & 255) * f));
  return `rgb(${r},${g},${b})`;
}

function paint(spec: IconSpec): string {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d')!;
  const px = (cx: number, cy: number, w: number, h: number, col: string) => { x.fillStyle = col; x.fillRect(cx, cy, w, h); };
  const outline = '#1a120c';
  const a = spec.a, b = spec.b ?? shade(spec.a, 0.7);
  const diag = (x0: number, y0: number, len: number, w: number, col: string) => {
    for (let i = 0; i < len; i++) px(x0 + i, y0 - i, w, w, col);
  };
  switch (spec.shape) {
    case 'ore': {
      px(6, 10, 20, 16, outline); px(8, 8, 16, 20, outline);
      px(8, 10, 16, 16, '#7f8389'); px(9, 9, 14, 2, '#9da1a6'); px(8, 22, 16, 4, '#5d6066');
      for (const [ox, oy, s] of [[10, 12, 4], [17, 14, 5], [12, 19, 4], [19, 21, 3]]) { px(ox, oy, s, s, a); px(ox, oy, 1, 1, '#ffffff'); }
      px(15, 11, 2, 2, b); px(11, 24, 2, 2, b);
      break;
    }
    case 'bar': {
      x.fillStyle = outline; x.beginPath(); x.moveTo(4, 24); x.lineTo(10, 12); x.lineTo(28, 12); x.lineTo(28, 22); x.lineTo(22, 26); x.lineTo(4, 26); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(6, 24); x.lineTo(11, 14); x.lineTo(26, 14); x.lineTo(21, 24); x.fill();
      x.fillStyle = shade(a, 0.7); x.beginPath(); x.moveTo(21, 24); x.lineTo(26, 14); x.lineTo(26, 21); x.lineTo(21, 25); x.fill();
      px(12, 15, 10, 2, shade(a, 1.35));
      break;
    }
    case 'log': {
      px(4, 11, 24, 12, outline); px(5, 12, 20, 10, a); px(5, 13, 20, 1, shade(a, 1.3)); px(5, 19, 20, 2, shade(a, 0.7));
      px(23, 11, 6, 12, outline); px(24, 12, 4, 10, b); px(25, 14, 2, 6, shade(b, 0.8)); px(25, 16, 2, 2, shade(b, 1.2));
      break;
    }
    case 'fish':
    case 'cooked': {
      const body = spec.shape === 'cooked' ? a : a;
      x.fillStyle = outline; x.beginPath(); x.ellipse(15, 16, 11, 7, 0, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.moveTo(24, 16); x.lineTo(31, 9); x.lineTo(31, 23); x.fill();
      x.fillStyle = body; x.beginPath(); x.ellipse(15, 16, 9.5, 5.5, 0, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.moveTo(24, 16); x.lineTo(29.5, 11); x.lineTo(29.5, 21); x.fill();
      x.fillStyle = spec.shape === 'cooked' ? shade(a, 0.6) : b; x.fillRect(8, 17, 14, 3);
      if (spec.shape === 'cooked') { px(10, 12, 2, 8, shade(a, 0.45)); px(15, 11, 2, 10, shade(a, 0.45)); px(20, 12, 2, 8, shade(a, 0.45)); }
      else { px(8, 14, 2, 2, '#ffffff'); px(9, 14, 1, 1, '#000000'); }
      px(12, 12, 6, 1, shade(body, 1.3));
      break;
    }
    case 'sword': {
      diag(9, 22, 16, 3, outline); diag(10, 21, 15, 2, a); diag(11, 20, 13, 1, shade(a, 1.4));
      px(5, 21, 10, 3, outline); px(6, 22, 8, 1, '#c8a040');
      diag(4, 28, 5, 3, outline); diag(5, 27, 4, 2, b);
      px(3, 28, 3, 3, '#c8a040');
      break;
    }
    case 'bow': {
      // A bow on the diagonal, its string straight across behind, an arrow nocked
      x.lineCap = 'round';
      x.strokeStyle = outline; x.lineWidth = 5; x.beginPath(); x.moveTo(7, 26); x.quadraticCurveTo(6, 6, 26, 7); x.stroke();
      x.strokeStyle = a; x.lineWidth = 3; x.beginPath(); x.moveTo(7, 26); x.quadraticCurveTo(6, 6, 26, 7); x.stroke();
      x.strokeStyle = '#efe6cf'; x.lineWidth = 1; x.beginPath(); x.moveTo(7, 26); x.lineTo(26, 7); x.stroke();
      x.strokeStyle = outline; x.lineWidth = 3; x.beginPath(); x.moveTo(11, 22); x.lineTo(25, 26); x.stroke();
      x.strokeStyle = '#c8b090'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(11, 22); x.lineTo(25, 26); x.stroke();
      px(9, 20, 3, 3, b); px(24, 25, 3, 3, '#c8c8d0');
      break;
    }
    case 'pick': {
      diag(6, 28, 18, 3, outline); diag(7, 27, 17, 2, b);
      x.strokeStyle = outline; x.lineWidth = 5; x.beginPath(); x.moveTo(8, 9); x.quadraticCurveTo(18, 3, 29, 12); x.stroke();
      x.strokeStyle = a; x.lineWidth = 3; x.beginPath(); x.moveTo(9, 9); x.quadraticCurveTo(18, 4.5, 28, 12); x.stroke();
      break;
    }
    case 'hatchet': {
      diag(7, 28, 17, 3, outline); diag(8, 27, 16, 2, b);
      x.fillStyle = outline; x.beginPath(); x.moveTo(16, 6); x.lineTo(28, 4); x.lineTo(28, 18); x.lineTo(20, 14); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(18, 7); x.lineTo(26.5, 5.5); x.lineTo(26.5, 16); x.lineTo(20, 12.5); x.fill();
      px(25, 6, 2, 9, shade(a, 1.4));
      break;
    }
    case 'rod': {
      diag(4, 29, 25, 2, outline); diag(5, 28, 23, 1, a);
      px(7, 22, 5, 5, outline); px(8, 23, 3, 3, '#5a5a5a');
      x.strokeStyle = '#e8e8e8'; x.lineWidth = 1; x.beginPath(); x.moveTo(28.5, 5); x.quadraticCurveTo(31, 18, 26, 26); x.stroke();
      px(25, 25, 3, 3, '#d8362a');
      break;
    }
    case 'bread': {
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 18, 13, 8, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 18, 11.5, 6.5, 0, 0, Math.PI * 2); x.fill();
      px(9, 14, 3, 2, shade(a, 1.3)); px(14, 13, 3, 2, shade(a, 1.3)); px(19, 14, 3, 2, shade(a, 1.3));
      px(6, 21, 20, 2, shade(a, 0.75));
      break;
    }
    case 'helm': {
      x.fillStyle = outline; x.beginPath(); x.arc(16, 19, 12, Math.PI, 0); x.fill(); px(3, 19, 26, 5, outline);
      x.fillStyle = a; x.beginPath(); x.arc(16, 19, 10, Math.PI, 0); x.fill(); px(5, 19, 22, 3, shade(a, 0.8));
      px(15, 8, 2, 14, shade(a, 1.3));
      break;
    }
    case 'chest': {
      // A jerkin: shoulders, body, the trim down the front
      x.fillStyle = outline; x.beginPath(); x.moveTo(5, 9); x.lineTo(11, 5); x.lineTo(21, 5); x.lineTo(27, 9); x.lineTo(25, 15); x.lineTo(23, 14); x.lineTo(23, 28); x.lineTo(9, 28); x.lineTo(9, 14); x.lineTo(7, 15); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(7, 9.5); x.lineTo(12, 7); x.lineTo(20, 7); x.lineTo(25, 9.5); x.lineTo(24, 12.5); x.lineTo(21.5, 12); x.lineTo(21.5, 26.5); x.lineTo(10.5, 26.5); x.lineTo(10.5, 12); x.lineTo(8, 12.5); x.fill();
      px(15, 7, 2, 20, b ?? shade(a, 0.7)); px(11, 20, 10, 2, shade(a, 0.75));
      break;
    }
    case 'legs': {
      x.fillStyle = outline; x.beginPath(); x.moveTo(8, 5); x.lineTo(24, 5); x.lineTo(25, 28); x.lineTo(18, 28); x.lineTo(16, 13); x.lineTo(14, 28); x.lineTo(7, 28); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(10, 7); x.lineTo(22, 7); x.lineTo(23, 26.5); x.lineTo(19.5, 26.5); x.lineTo(16, 10.5); x.lineTo(12.5, 26.5); x.lineTo(9, 26.5); x.fill();
      px(9, 7, 14, 2, b ?? shade(a, 0.7));
      break;
    }
    case 'gloves': {
      x.fillStyle = outline; x.fillRect(7, 6, 10, 20); x.fillRect(17, 12, 6, 8); x.fillRect(5, 22, 14, 6);
      x.fillStyle = a; x.fillRect(9, 8, 6, 15); x.fillRect(15, 14, 6, 4); px(7, 23, 10, 4, b ?? shade(a, 0.7));
      px(11, 8, 1, 12, shade(a, 0.75));
      break;
    }
    case 'boots': {
      x.fillStyle = outline; x.beginPath(); x.moveTo(8, 4); x.lineTo(17, 4); x.lineTo(17, 18); x.lineTo(27, 22); x.lineTo(27, 28); x.lineTo(7, 28); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(10, 6); x.lineTo(15, 6); x.lineTo(15, 19.5); x.lineTo(25, 23.5); x.lineTo(25, 26); x.lineTo(9, 26); x.fill();
      px(9, 6, 7, 2, b ?? shade(a, 0.7));
      break;
    }
    case 'shell': {
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 18, 13, 10, 0, Math.PI, 0); x.fill(); px(3, 18, 26, 4, outline);
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 18, 11, 8.5, 0, Math.PI, 0); x.fill();
      px(15, 10, 2, 10, shade(a, 0.6));
      for (const [ox, oy] of [[9, 15], [21, 13], [12, 11], [23, 17]]) px(ox, oy, 2, 2, b);
      break;
    }
    case 'pelt': {
      x.fillStyle = outline; x.beginPath(); x.moveTo(4, 10); x.lineTo(28, 8); x.lineTo(26, 26); x.lineTo(16, 22); x.lineTo(6, 27); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(6, 11); x.lineTo(26, 10); x.lineTo(24.5, 24); x.lineTo(16, 20); x.lineTo(7.5, 24.5); x.fill();
      for (let i = 0; i < 8; i++) px(8 + i * 2, 12 + (i % 3) * 3, 1, 3, shade(a, 0.7));
      break;
    }
    case 'shoe': {
      // A horseshoe hung on a halter strap
      x.strokeStyle = outline; x.lineWidth = 7; x.beginPath(); x.arc(16, 15, 9, Math.PI * 0.15, Math.PI * 0.85, true); x.stroke();
      x.strokeStyle = a; x.lineWidth = 4; x.beginPath(); x.arc(16, 15, 9, Math.PI * 0.15, Math.PI * 0.85, true); x.stroke();
      for (const [ox, oy] of [[8, 13], [11, 8], [21, 8], [24, 13]]) px(ox, oy, 1, 1, outline);
      px(14, 24, 4, 6, outline); px(15, 25, 2, 5, b ?? a);
      break;
    }
    case 'torch': {
      // A brand: the stave, the wrapped head, the flame
      diag(9, 27, 12, 5, outline); diag(10, 26, 11, 3, b ?? '#5a3a22');
      px(18, 9, 6, 6, outline); px(19, 10, 4, 4, '#2a2018');
      px(18, 2, 6, 7, outline); px(19, 3, 4, 6, a); px(20, 4, 2, 4, '#fff0b0');
      break;
    }
    case 'lantern': {
      // A lantern on its hook
      px(15, 3, 2, 4, outline); px(10, 7, 12, 3, outline); px(10, 24, 12, 3, outline);
      px(10, 10, 12, 14, outline); px(12, 11, 8, 12, a); px(14, 13, 4, 8, '#fff6d0');
      px(11, 8, 10, 1, b ?? '#2a2a2e'); px(11, 25, 10, 1, b ?? '#2a2a2e');
      break;
    }
    case 'wheel': {
      // A cartwheel: an iron tyre on a painted rim, spokes to the hub
      x.strokeStyle = outline; x.lineWidth = 6; x.beginPath(); x.arc(16, 16, 11, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = a; x.lineWidth = 3; x.beginPath(); x.arc(16, 16, 11, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = b ?? a; x.lineWidth = 2;
      for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 4; x.beginPath(); x.moveTo(16 - Math.cos(t) * 10, 16 - Math.sin(t) * 10); x.lineTo(16 + Math.cos(t) * 10, 16 + Math.sin(t) * 10); x.stroke(); }
      px(13, 13, 6, 6, outline); px(14, 14, 4, 4, '#8a8a8c');
      break;
    }
    case 'whistle': {
      diag(7, 24, 14, 5, outline); diag(8, 23, 13, 3, a);
      px(13, 16, 3, 3, outline);
      px(22, 7, 3, 3, shade(a, 1.3));
      break;
    }
    case 'fiddle': {
      // A stringed body on the slant, its neck up to the right: fiddle, lute or gurdy by colour
      x.save(); x.translate(16, 17); x.rotate(-0.7);
      x.fillStyle = outline; x.beginPath(); x.ellipse(0, 5, 8, 9, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(0, 5, 6.5, 7.5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = outline; x.fillRect(-2, -14, 4, 13); x.fillRect(-1.5, 2, 3, 3);
      x.fillStyle = b; x.fillRect(-1, -13, 2, 12); x.fillRect(-2.5, -16, 5, 3);
      x.fillStyle = '#f0e0b0'; x.fillRect(-0.5, -12, 1, 18);
      x.restore();
      break;
    }
    case 'harp': {
      x.strokeStyle = outline; x.lineWidth = 5; x.beginPath(); x.moveTo(8, 28); x.lineTo(8, 6); x.quadraticCurveTo(18, 4, 25, 12); x.lineTo(14, 28); x.closePath(); x.stroke();
      x.strokeStyle = a; x.lineWidth = 3; x.stroke();
      x.fillStyle = b; for (let i = 0; i < 4; i++) x.fillRect(11 + i * 3, 9 + i * 2, 1, 16 - i * 3);
      break;
    }
    case 'drum': {
      x.fillStyle = outline; x.beginPath(); x.arc(16, 16, 12, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.arc(16, 16, 10.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = b; x.beginPath(); x.arc(16, 16, 8.5, 0, Math.PI * 2); x.fill();
      px(11, 11, 3, 2, '#fff6dc');
      diag(19, 28, 9, 2, outline); px(26, 18, 4, 4, outline); px(27, 19, 2, 2, '#c8b088');
      break;
    }
    case 'horn': {
      x.strokeStyle = outline; x.lineWidth = 6; x.beginPath(); x.arc(14, 16, 8, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = a; x.lineWidth = 3; x.beginPath(); x.arc(14, 16, 8, 0, Math.PI * 2); x.stroke();
      x.fillStyle = outline; x.beginPath(); x.moveTo(20, 18); x.lineTo(30, 12); x.lineTo(30, 26); x.closePath(); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(21, 18.5); x.lineTo(29, 14); x.lineTo(29, 24); x.closePath(); x.fill();
      px(4, 15, 4, 2, b);
      break;
    }
    case 'pipes': {
      x.fillStyle = outline; x.beginPath(); x.ellipse(13, 20, 9, 7, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(13, 20, 7.5, 5.5, 0, 0, Math.PI * 2); x.fill();
      for (const [ox, len] of [[17, 16], [21, 13], [25, 10]]) { px(ox, 18 - len, 3, len, outline); px(ox + 1, 19 - len, 1, len - 2, b); px(ox - 1, 17 - len, 5, 2, '#e8dcc0'); }
      px(9, 25, 3, 6, outline); px(10, 25, 1, 5, b);
      break;
    }
    case 'gel': {
      x.fillStyle = outline; x.beginPath(); x.arc(16, 18, 11, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.arc(16, 18, 9, 0, Math.PI * 2); x.fill();
      px(11, 13, 4, 3, '#ffffff');
      break;
    }
    case 'fang': {
      x.fillStyle = outline; x.beginPath(); x.moveTo(10, 4); x.quadraticCurveTo(26, 8, 20, 29); x.lineTo(14, 26); x.quadraticCurveTo(18, 12, 6, 7); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(11, 6); x.quadraticCurveTo(23, 9, 19, 26); x.lineTo(16, 24.5); x.quadraticCurveTo(18, 12, 9, 7.5); x.fill();
      break;
    }
    case 'bag': {
      // A sack tied at the neck
      x.fillStyle = outline; x.beginPath(); x.moveTo(9, 12); x.quadraticCurveTo(3, 28, 16, 28); x.quadraticCurveTo(29, 28, 23, 12); x.closePath(); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(10.5, 13); x.quadraticCurveTo(5, 26.5, 16, 26.5); x.quadraticCurveTo(27, 26.5, 21.5, 13); x.closePath(); x.fill();
      px(11, 9, 10, 4, outline); px(12, 10, 8, 2, a);
      px(11, 12, 10, 2, b); px(14, 4, 4, 6, outline); px(15, 5, 2, 4, a);
      px(12, 16, 2, 6, shade(a, 1.25));
      break;
    }
    case 'letter': {
      // A folded letter, its flap's creases running down to a wax seal
      px(4, 8, 24, 17, outline);
      px(5, 9, 22, 15, a);
      px(5, 21, 22, 3, shade(a, 0.82));
      for (let i = 0; i < 10; i++) { px(5 + i, 9 + Math.floor(i * 0.6), 1, 1, shade(a, 0.62)); px(26 - i, 9 + Math.floor(i * 0.6), 1, 1, shade(a, 0.62)); }
      px(14, 13, 4, 6, outline); px(13, 14, 6, 4, outline);
      px(14, 14, 4, 4, b); px(15, 14, 1, 1, shade(b, 1.5));
      break;
    }
    case 'ring': {
      // A band seen a little from above, light on its near rim; a stone in a claw on top if it has one
      const metal = a, dark = shade(a, 0.55), light = shade(a, 1.35);
      x.lineWidth = 6; x.strokeStyle = outline; x.beginPath(); x.ellipse(16, 19, 9, 6.5, 0, 0, Math.PI * 2); x.stroke();
      x.lineWidth = 3.5; x.strokeStyle = dark; x.beginPath(); x.ellipse(16, 19, 9, 6.5, 0, Math.PI, Math.PI * 2); x.stroke();
      x.strokeStyle = metal; x.beginPath(); x.ellipse(16, 19, 9, 6.5, 0, 0, Math.PI); x.stroke();
      x.lineWidth = 1.2; x.strokeStyle = light; x.beginPath(); x.ellipse(16, 19.6, 9, 6.5, 0, 0.35, Math.PI - 0.35); x.stroke();
      if (spec.b) {
        px(12, 7, 8, 8, outline); px(13, 11, 6, 3, dark);                                   // the claw
        x.fillStyle = outline; x.beginPath(); x.moveTo(16, 3); x.lineTo(21, 8); x.lineTo(16, 13); x.lineTo(11, 8); x.fill();
        x.fillStyle = spec.b; x.beginPath(); x.moveTo(16, 4.5); x.lineTo(19.5, 8); x.lineTo(16, 11.5); x.lineTo(12.5, 8); x.fill();
        px(14, 6, 2, 2, '#ffffff'); px(17, 9, 2, 1, shade(spec.b, 0.6));
      } else px(10, 21, 3, 1, '#ffffff');
      break;
    }
    case 'pendant': {
      // A chain in a deep loop, a setting at the bottom with its stone
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, cx = 5 + t * 22, cy = 5 + Math.sin(t * Math.PI) * 13;
        px(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3, outline); px(Math.round(cx), Math.round(cy), 1, 1, i % 2 ? a : shade(a, 1.3));
      }
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 23, 6, 7, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 23, 4.8, 5.8, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = spec.b ?? shade(a, 0.7); x.beginPath(); x.ellipse(16, 23.5, 3.2, 4.2, 0, 0, Math.PI * 2); x.fill();
      px(14, 21, 2, 2, '#ffffff'); px(15, 16, 2, 2, outline); px(15, 17, 2, 1, a);
      break;
    }
    case 'earring': {
      // A single drop on a hook of wire
      x.lineWidth = 3; x.strokeStyle = outline; x.beginPath(); x.arc(14, 9, 4.5, Math.PI * 0.9, Math.PI * 2.25); x.stroke();
      x.lineWidth = 1.4; x.strokeStyle = a; x.beginPath(); x.arc(14, 9, 4.5, Math.PI * 0.9, Math.PI * 2.25); x.stroke();
      px(17, 12, 2, 6, outline); px(17.5, 12, 1, 6, a);
      x.fillStyle = outline; x.beginPath(); x.moveTo(18, 16); x.lineTo(23, 23); x.arc(18, 24, 5, 0, Math.PI); x.lineTo(13, 23); x.fill();
      x.fillStyle = spec.b ?? a; x.beginPath(); x.moveTo(18, 17.5); x.lineTo(21.8, 23.2); x.arc(18, 24, 3.8, 0, Math.PI); x.lineTo(14.2, 23.2); x.fill();
      px(16, 21, 2, 2, '#ffffff');
      break;
    }
    case 'hoops': case 'studs': {
      // A pair, side by side: two thin hoops, or two little knots of metal
      for (const ox of [10, 22]) {
        if (spec.shape === 'hoops') {
          x.lineWidth = 3.4; x.strokeStyle = outline; x.beginPath(); x.arc(ox, 17, 6, 0, Math.PI * 2); x.stroke();
          x.lineWidth = 1.6; x.strokeStyle = a; x.beginPath(); x.arc(ox, 17, 6, 0, Math.PI * 2); x.stroke();
          px(ox - 4, 13, 2, 1, shade(a, 1.4));
        } else {
          x.fillStyle = outline; x.beginPath(); x.arc(ox, 16, 5, 0, Math.PI * 2); x.fill();
          x.fillStyle = a; x.beginPath(); x.arc(ox, 16, 3.6, 0, Math.PI * 2); x.fill();
          x.strokeStyle = shade(a, 0.6); x.lineWidth = 1; x.beginPath(); x.moveTo(ox - 2.5, 16); x.lineTo(ox + 2.5, 16); x.moveTo(ox, 13.5); x.lineTo(ox, 18.5); x.stroke();
          px(ox - 2, 14, 1, 1, '#ffffff'); px(ox, 21, 1, 4, outline);
        }
      }
      break;
    }
case 'book': {
      // A closed book, its pages' edge showing, a band round the cover
      px(6, 6, 20, 22, outline); px(7, 7, 17, 20, a); px(7, 7, 3, 20, b);
      px(24, 8, 2, 18, '#e8dcc0'); px(24, 9, 1, 16, '#c8b898');
      px(10, 14, 14, 2, shade(a, 0.6)); px(12, 9, 9, 1, shade(a, 1.35));
      break;
    }
    case 'scroll': {
      // A sheet of paper rolled at both ends, a line or two of writing
      px(7, 6, 18, 21, outline); px(8, 8, 16, 17, a);
      px(6, 5, 20, 4, outline); px(7, 6, 18, 2, shade(a, 0.85)); px(6, 24, 20, 4, outline); px(7, 25, 18, 2, shade(a, 0.85));
      for (const y of [11, 14, 17, 20]) px(10, y, y === 20 ? 7 : 12, 1, b);
      break;
    }
    case 'map': {
      // A map, unrolled: a coast, a dotted way, and a cross where it ends
      px(4, 7, 24, 19, outline); px(5, 8, 22, 17, a);
      x.strokeStyle = shade(a, 0.6); x.lineWidth = 1; x.beginPath(); x.moveTo(5.5, 20); x.quadraticCurveTo(12, 14, 9, 9); x.stroke();
      for (let i = 0; i < 6; i++) px(11 + i * 2, 21 - i, 1, 1, '#5a3a24');
      px(21, 11, 1, 1, b); px(22, 12, 1, 1, b); px(23, 13, 1, 1, b); px(23, 11, 1, 1, b); px(21, 13, 1, 1, b);
      break;
    }
    case 'bottle': {
      // A glass bottle, stoppered, with what's in it showing through
      px(11, 3, 10, 6, outline); px(12, 4, 8, 4, '#8a6a4a');
      px(13, 8, 6, 5, outline); px(14, 8, 4, 5, '#c8d8d8');
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 21, 9, 9, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#c8d8d8'; x.beginPath(); x.ellipse(16, 21, 7.5, 7.5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 23, 7, 5.5, 0, 0, Math.PI * 2); x.fill();
      px(11, 16, 2, 4, '#ffffff');
      break;
    }
    case 'jar': {
      // A glazed crock with a lid
      px(8, 9, 16, 19, outline); px(9, 10, 14, 17, a); px(9, 10, 3, 17, shade(a, 1.25)); px(20, 10, 3, 17, shade(a, 0.75));
      px(10, 5, 12, 5, outline); px(11, 6, 10, 3, b); px(14, 3, 4, 3, outline); px(15, 4, 2, 1, b);
      px(9, 14, 14, 1, shade(a, 0.6));
      break;
    }
    case 'berries': {
      for (const [cx, cy] of [[11, 18], [18, 17], [14, 23], [21, 23], [15, 13]]) {
        x.fillStyle = outline; x.beginPath(); x.arc(cx, cy, 5, 0, Math.PI * 2); x.fill();
        x.fillStyle = a; x.beginPath(); x.arc(cx, cy, 3.8, 0, Math.PI * 2); x.fill();
        px(cx - 2, cy - 2, 1, 1, '#ffffff');
      }
      px(18, 5, 6, 3, '#3a7a2a'); px(17, 7, 2, 4, '#2a5a1e');
      break;
    }
    case 'egg': {
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 17, 9, 12, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 17, 7.5, 10.5, 0, 0, Math.PI * 2); x.fill();
      for (const [ox, oy] of [[13, 13], [19, 17], [14, 21], [18, 24]]) px(ox, oy, 2, 1, b);
      px(12, 10, 2, 3, '#ffffff');
      break;
    }
    case 'flatcap': {
      // a soft flat cap from the side, its short peak to the right
      x.fillStyle = outline; x.beginPath(); x.ellipse(15, 17, 12, 7, 0, Math.PI, 0); x.fill(); px(3, 16, 24, 4, outline);
      x.fillStyle = a; x.beginPath(); x.ellipse(15, 17, 10.5, 5.5, 0, Math.PI, 0); x.fill(); px(4, 16, 22, 3, a);
      px(24, 18, 7, 3, outline); px(25, 18, 5, 2, b);
      px(8, 13, 10, 1, shade(a, 1.2)); px(14, 11, 2, 2, b);
      break;
    }
    case 'pilgrimhat': {
      // the pilgrim hat: a wide brim, a tall crown, a buckled band, a white feather and a little hook
      px(2, 22, 28, 4, outline); px(3, 23, 26, 2, shade(a, 1.2));
      px(9, 8, 14, 15, outline); px(10, 9, 12, 13, a);
      px(9, 17, 14, 4, outline); px(10, 18, 12, 2, '#7a4a26');
      px(14, 17, 4, 4, b); px(15, 18, 2, 2, outline);
      for (let i = 0; i < 6; i++) px(21 + i, 15 - i * 2, 2, 3, '#f0ece0');
      px(26, 4, 2, 2, '#3a2e26');
      px(19, 21, 1, 3, '#c8ccd4'); px(19, 23, 2, 1, '#c8ccd4');
      break;
    }
    case 'pumpkin': {
      // A ribbed pumpkin with its stalk and a curl of vine
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 19, 13, 10, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 19, 11.5, 8.5, 0, 0, Math.PI * 2); x.fill();
      for (const ox of [9, 16, 23]) px(ox, 12, 1, 15, shade(a, 0.72));
      px(10, 14, 2, 4, shade(a, 1.25)); px(15, 7, 3, 5, outline); px(16, 7, 1, 4, '#6a5a2a');
      px(18, 8, 4, 2, b); px(21, 6, 2, 2, b);
      break;
    }
    case 'butter': {
      // A block of butter on a board, a thistle pressed on top
      px(3, 21, 26, 6, outline); px(4, 22, 24, 4, '#8a6a42');
      px(7, 11, 18, 11, outline); px(8, 12, 16, 9, a); px(8, 12, 16, 2, shade(a, 1.15));
      px(14, 15, 4, 3, shade(a, 0.75)); px(15, 14, 2, 1, shade(a, 0.75));
      break;
    }
    case 'cheese': {
      // A cloth-bound truckle, a wedge cut from it
      px(5, 9, 22, 18, outline); px(6, 10, 20, 16, b); px(6, 10, 20, 3, shade(b, 1.15));
      px(18, 10, 8, 9, outline); px(19, 11, 6, 8, a);
      for (const [ox, oy] of [[20, 13], [23, 16]]) px(ox, oy, 2, 2, shade(a, 0.75));
      for (const oy of [15, 20]) px(6, oy, 12, 1, shade(b, 0.8));
      break;
    }
    case 'omelette': {
      // A folded omelette in a pan, cheese at its edge
      px(2, 16, 4, 2, outline); px(0, 16, 3, 2, '#4a3a2a');
      x.fillStyle = outline; x.beginPath(); x.ellipse(18, 18, 13, 8, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#3a3a40'; x.beginPath(); x.ellipse(18, 18, 11.5, 6.5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(18, 17, 8.5, 4.5, 0.15, 0, Math.PI); x.fill();
      px(11, 17, 15, 1, shade(a, 0.75)); px(15, 19, 3, 1, b); px(21, 19, 2, 1, b);
      break;
    }
    case 'breadbutter': {
      // Two slices, the butter spread to the edges
      for (const [ox, oy] of [[4, 8], [12, 14]]) {
        px(ox, oy, 16, 14, outline); px(ox + 1, oy + 1, 14, 12, '#b8844a');
        px(ox + 2, oy + 2, 12, 10, '#ecd8a8'); px(ox + 3, oy + 3, 10, 6, a);
      }
      break;
    }
    case 'yarn': {
      // A skein of wool, its strands and a loose end
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 16, 11, 11, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 16, 9.5, 9.5, 0, 0, Math.PI * 2); x.fill();
      for (let i = 0; i < 4; i++) { x.strokeStyle = b; x.lineWidth = 1; x.beginPath(); x.ellipse(16, 16, 9 - i * 2, 4 + i, 0.6 + i * 0.4, 0, Math.PI * 2); x.stroke(); }
      px(24, 24, 2, 2, a); px(26, 26, 3, 1, a); px(28, 27, 2, 1, a);
      break;
    }
    case 'rug': {
      // A woven rug, its border and its fringe
      px(3, 8, 26, 16, outline); px(4, 9, 24, 14, b); px(6, 11, 20, 10, a);
      for (let i = 0; i < 5; i++) px(9 + i * 3, 13 + (i % 2) * 3, 2, 2, b);
      for (let i = 0; i < 12; i++) { px(4 + i * 2, 24, 1, 3, a); px(4 + i * 2, 5, 1, 3, a); }
      break;
    }
    case 'scarecrow': {
      // A straw man on his cross of poles: sack head, hat, an old coat, straw at the cuffs
      px(15, 12, 2, 19, '#5a4a32'); px(4, 14, 24, 2, '#5a4a32');
      px(9, 13, 14, 10, outline); px(10, 14, 12, 8, b);
      px(3, 13, 3, 4, a); px(26, 13, 3, 4, a); px(13, 22, 6, 3, a);
      px(12, 4, 8, 9, outline); px(13, 5, 6, 7, '#d8c8a0'); px(14, 7, 1, 1, outline); px(17, 7, 1, 1, outline); px(14, 10, 4, 1, outline);
      px(10, 3, 12, 2, '#3a2a1e'); px(13, 0, 6, 3, '#3a2a1e');
      break;
    }
    case 'rosette': {
      // A prize rosette: pleated ring, gold middle, two tails
      px(10, 18, 4, 13, outline); px(11, 19, 2, 11, a); px(18, 18, 4, 13, outline); px(19, 19, 2, 11, a);
      x.fillStyle = outline; x.beginPath(); x.arc(16, 13, 12, 0, Math.PI * 2); x.fill();
      for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2; x.fillStyle = i % 2 ? a : shade(a, 0.8); x.beginPath(); x.moveTo(16, 13); x.arc(16, 13, 11, t, t + Math.PI / 8); x.fill(); }
      x.fillStyle = outline; x.beginPath(); x.arc(16, 13, 5.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = b; x.beginPath(); x.arc(16, 13, 4.5, 0, Math.PI * 2); x.fill();
      px(14, 11, 2, 2, shade(b, 1.3));
      break;
    }
    case 'drill': {
      // A seed drill: the hopper on its wheel, handles back, coulters below
      px(19, 3, 2, 12, outline); px(23, 3, 2, 12, outline); px(19, 3, 6, 2, outline);
      px(5, 8, 16, 10, outline); px(6, 9, 14, 8, a); px(6, 9, 14, 2, shade(a, 1.2)); px(9, 12, 8, 2, '#c8a858');
      x.fillStyle = outline; x.beginPath(); x.arc(11, 23, 7, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#6a4a2a'; x.beginPath(); x.arc(11, 23, 5.5, 0, Math.PI * 2); x.fill();
      px(10, 18, 2, 10, outline); px(6, 22, 10, 2, outline);
      for (const ox of [18, 22, 26]) { px(ox, 17, 2, 10, b); px(ox, 27, 2, 2, shade(b, 0.7)); }
      break;
    }
    case 'pie': {
      // A pie in its dish, the crust latticed
      px(3, 18, 26, 8, outline); px(4, 19, 24, 6, '#8a8a90');
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 17, 12, 7, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 17, 10.5, 5.5, 0, 0, Math.PI * 2); x.fill();
      for (let i = -2; i <= 2; i++) { px(15 + i * 4, 12, 1, 10, shade(a, 0.7)); }
      px(7, 16, 18, 1, shade(a, 0.7)); px(9, 13, 6, 1, shade(a, 1.3));
      break;
    }
    case 'veg': {
      // A bulb or a root with its tops
      for (const [dx, h] of [[-4, 9], [0, 12], [4, 9]]) px(15 + dx, 4 + 12 - h, 2, h, '#3a7a2a');
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 21, 9, 8, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.ellipse(16, 21, 7.5, 6.5, 0, 0, Math.PI * 2); x.fill();
      px(11, 18, 2, 4, shade(a, 1.3)); px(15, 27, 2, 2, b);
      break;
    }
    case 'sheaf': {
      // A sheaf of grain, tied at the waist
      for (let i = 0; i < 7; i++) { const dx = (i - 3) * 1.6; x.strokeStyle = outline; x.lineWidth = 2.4; x.beginPath(); x.moveTo(16, 26); x.lineTo(16 + dx, 9); x.stroke(); }
      for (let i = 0; i < 7; i++) { const dx = (i - 3) * 1.6; x.strokeStyle = a; x.lineWidth = 1.2; x.beginPath(); x.moveTo(16, 26); x.lineTo(16 + dx, 9); x.stroke(); px(Math.round(15 + dx), 5, 2, 5, b); }
      px(12, 19, 9, 2, '#7a5a2a');
      break;
    }
    case 'gem': {
      // A cut stone, facets lit from the top left
      x.fillStyle = outline; x.beginPath(); x.moveTo(16, 4); x.lineTo(27, 13); x.lineTo(16, 29); x.lineTo(5, 13); x.closePath(); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(16, 6); x.lineTo(25, 13); x.lineTo(16, 26); x.lineTo(7, 13); x.closePath(); x.fill();
      x.fillStyle = shade(a, 1.4); x.beginPath(); x.moveTo(16, 6); x.lineTo(7, 13); x.lineTo(16, 13); x.closePath(); x.fill();
      x.fillStyle = shade(a, 0.7); x.beginPath(); x.moveTo(16, 13); x.lineTo(25, 13); x.lineTo(16, 26); x.closePath(); x.fill();
      px(11, 11, 2, 1, '#ffffff');
      break;
    }
    case 'key': {
      x.fillStyle = outline; x.beginPath(); x.arc(10, 11, 7, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.arc(10, 11, 5, 0, Math.PI * 2); x.fill();
      x.fillStyle = outline; x.beginPath(); x.arc(10, 11, 2, 0, Math.PI * 2); x.fill();
      for (let i = 0; i < 13; i++) { px(13 + i, 14 + i, 3, 3, outline); }
      for (let i = 0; i < 13; i++) { px(14 + i, 15 + i, 1, 1, a); }
      px(20, 23, 4, 2, outline); px(24, 26, 3, 2, outline);
      break;
    }
    case 'cloak': {
      // A cloak hung by its hood
      x.fillStyle = outline; x.beginPath(); x.moveTo(12, 4); x.lineTo(20, 4); x.lineTo(28, 28); x.lineTo(4, 28); x.closePath(); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(13, 6); x.lineTo(19, 6); x.lineTo(26, 26); x.lineTo(6, 26); x.closePath(); x.fill();
      x.fillStyle = b; x.beginPath(); x.moveTo(16, 6); x.lineTo(19, 6); x.lineTo(26, 26); x.lineTo(18, 26); x.closePath(); x.fill();
      px(13, 6, 6, 3, shade(a, 0.6)); px(15, 9, 2, 2, '#d8b050');
      break;
    }
    case 'chair': {
      // A piece of a room: a chair, or what stands for it
      px(8, 4, 4, 24, outline); px(9, 5, 2, 22, a);
      px(8, 15, 18, 4, outline); px(9, 16, 16, 2, shade(a, 1.2));
      px(22, 15, 4, 13, outline); px(23, 16, 2, 11, a); px(8, 4, 4, 2, shade(a, 1.4));
      px(11, 8, 1, 6, b);
      break;
    }
    case 'block': {
      // A dressed block of stone, lit on top
      px(5, 9, 22, 18, outline); px(6, 10, 20, 16, a); px(6, 10, 20, 4, shade(a, 1.25)); px(22, 10, 4, 16, shade(a, 0.75));
      px(6, 18, 16, 1, shade(a, 0.6)); px(13, 14, 1, 4, shade(a, 0.6)); px(10, 19, 1, 7, shade(a, 0.6));
      break;
    }
    case 'horse': {
      // A horse's head and neck in its coat, a dark mane down the crest, an ear, an eye, the halter in its cloth
      const head = (inset: number) => { x.beginPath(); x.moveTo(23 - inset, 30); x.lineTo(25 - inset, 15); x.lineTo(21, 5 + inset); x.lineTo(15, 4 + inset); x.lineTo(5 + inset, 11); x.lineTo(4 + inset, 16 - inset); x.lineTo(9, 18 - inset); x.lineTo(14, 15); x.lineTo(12 + inset, 30); x.closePath(); x.fill(); };
      x.fillStyle = outline; head(0);
      x.fillStyle = a; head(1);
      x.fillStyle = shade(a, 1.18); x.beginPath(); x.moveTo(14, 6); x.lineTo(7, 11); x.lineTo(9, 12); x.lineTo(15, 8); x.fill();
      x.strokeStyle = shade(a, 0.45); x.lineWidth = 3; x.beginPath(); x.moveTo(20, 4); x.quadraticCurveTo(26, 14, 24, 29); x.stroke();
      x.fillStyle = outline; x.beginPath(); x.moveTo(17, 5); x.lineTo(19, 0); x.lineTo(21, 5); x.fill();
      px(12, 8, 2, 2, '#14100c');
      px(5, 14, 2, 1, shade(a, 0.5));
      x.strokeStyle = b ?? '#7a2a24'; x.lineWidth = 2; x.beginPath(); x.moveTo(6, 13); x.lineTo(12, 13); x.moveTo(16, 6); x.lineTo(13, 15); x.stroke();
      break;
    }
    case 'tail': {
      // A bushy tail or a fox's brush, curled, its tip pale
      x.lineCap = 'round';
      x.strokeStyle = outline; x.lineWidth = 11; x.beginPath(); x.moveTo(25, 27); x.quadraticCurveTo(4, 24, 9, 8); x.stroke();
      x.strokeStyle = a; x.lineWidth = 8; x.beginPath(); x.moveTo(25, 27); x.quadraticCurveTo(4, 24, 9, 8); x.stroke();
      x.strokeStyle = shade(a, 1.25); x.lineWidth = 2; x.beginPath(); x.moveTo(22, 24); x.quadraticCurveTo(8, 21, 10, 11); x.stroke();
      x.fillStyle = b ?? '#f0ece4'; x.beginPath(); x.arc(9, 8, 4, 0, Math.PI * 2); x.fill();
      x.lineCap = 'butt';
      break;
    }
    case 'heart': {
      // A heart, dark and wet-looking, a vessel at the top
      const h = (k: number) => { x.beginPath(); x.moveTo(16, 28 - k); x.bezierCurveTo(3 + k, 19, 4 + k, 7 + k, 11, 8 + k); x.bezierCurveTo(14, 8 + k, 16, 11, 16, 12); x.bezierCurveTo(16, 11, 18, 8 + k, 21, 8 + k); x.bezierCurveTo(28 - k, 7 + k, 29 - k, 19, 16, 28 - k); x.fill(); };
      x.fillStyle = outline; h(0); x.fillStyle = a; h(1.5);
      px(18, 4, 3, 6, outline); px(19, 5, 1, 5, shade(a, 0.7));
      px(10, 11, 3, 2, shade(a, 1.4));
      break;
    }
    case 'collar': {
      // A leather collar in a ring, iron studs round it, the buckle at the front
      x.strokeStyle = outline; x.lineWidth = 7; x.beginPath(); x.ellipse(16, 16, 11, 9, 0, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = a; x.lineWidth = 4; x.beginPath(); x.ellipse(16, 16, 11, 9, 0, 0, Math.PI * 2); x.stroke();
      for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; px(Math.round(16 + Math.cos(t) * 11) - 1, Math.round(16 + Math.sin(t) * 9) - 1, 2, 2, b ?? '#c8c8c0'); }
      px(13, 22, 6, 5, outline); px(14, 23, 4, 3, b ?? '#c8a050');
      break;
    }
    case 'tally': {
      // A tally stick on the slant, a notch cut for every one
      diag(6, 26, 22, 6, outline); diag(7, 25, 20, 4, a);
      for (let k = 0; k < 6; k++) px(9 + k * 3, 21 - k * 3, 2, 2, b ?? shade(a, 0.45));
      break;
    }
    case 'lockpick': {
      // Two bent pins: the pick with its hooked tip, and the tension wrench
      diag(6, 27, 19, 2, outline); diag(7, 26, 18, 1, a); px(24, 6, 3, 2, outline); px(25, 6, 2, 1, a);
      px(9, 8, 2, 14, outline); px(9, 8, 8, 2, outline); px(10, 9, 1, 12, a); px(10, 9, 6, 1, a);
      px(4, 25, 6, 4, outline); px(5, 26, 4, 2, b ?? '#3a2a1a');
      break;
    }
    case 'loupe': {
      // A jeweller's loupe: a brass cup with the lens at its mouth
      x.fillStyle = outline; x.beginPath(); x.moveTo(8, 9); x.lineTo(24, 9); x.lineTo(21, 27); x.lineTo(11, 27); x.closePath(); x.fill();
      x.fillStyle = a; x.beginPath(); x.moveTo(10, 11); x.lineTo(22, 11); x.lineTo(19.5, 25); x.lineTo(12.5, 25); x.closePath(); x.fill();
      x.fillStyle = outline; x.beginPath(); x.ellipse(16, 9, 9, 4, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = b ?? '#9fe8ff'; x.beginPath(); x.ellipse(16, 9, 7, 2.6, 0, 0, Math.PI * 2); x.fill();
      px(12, 8, 3, 1, '#ffffff'); px(12, 13, 1, 10, shade(a, 1.3));
      break;
    }
    case 'dye': {
      // A skein of wool hung from a stick into a pot of the dye, the dye's colour in both
      px(3, 5, 26, 3, outline); px(4, 6, 24, 1, '#8a6a44');
      px(11, 7, 10, 13, outline); px(12, 8, 8, 11, a); px(13, 8, 1, 11, shade(a, 1.3)); px(17, 8, 1, 11, shade(a, 0.75));
      x.fillStyle = outline; x.beginPath(); x.moveTo(6, 17); x.lineTo(26, 17); x.lineTo(24, 30); x.lineTo(8, 30); x.closePath(); x.fill();
      x.fillStyle = '#6a5a4a'; x.beginPath(); x.moveTo(8, 19); x.lineTo(24, 19); x.lineTo(22.5, 29); x.lineTo(9.5, 29); x.closePath(); x.fill();
      px(8, 18, 16, 2, a); px(10, 18, 3, 1, shade(a, 1.35));
      break;
    }
    case 'coin': {
      x.fillStyle = outline; x.beginPath(); x.arc(16, 16, 11, 0, Math.PI * 2); x.fill();
      x.fillStyle = a; x.beginPath(); x.arc(16, 16, 9, 0, Math.PI * 2); x.fill();
      px(12, 12, 3, 3, '#fff6c8');
      break;
    }
  }
  return c.toDataURL();
}

/** Which painted shape an item gets: its own, unless that's a stand-in (a loaf, a blob, a log) and its name says better. */
const BETTER: [RegExp, IconSpec['shape'], IconSpec['shape'][]?][] = [
  [/treasure map|\bmap\b/, 'map'],
  [/\bbook\b|register|ledger|\broll\b|\blog\b|survey|journal|price list/, 'book'],
  [/page|rubbing|recipe|reply|list\b|deed|bill of|copy of|notice/, 'scroll'],
  [/cloak/, 'cloak'],
  [/\bkey\b/, 'key'],
  [/crock|\bjars?\b|\bjug\b|\bjam\b|preserve|pickle|honey/, 'jar'],
  [/\bdye\b/, 'dye', ['gel']],
  [/\btail\b|\bbrush\b/, 'tail', ['fang']],
  [/\bheart\b/, 'heart', ['fang']],
  [/\bcollar\b/, 'collar', ['fang']],
  [/\bpelt\b/, 'pelt', ['fang']],
  [/\btally\b/, 'tally', ['pelt']],
  [/lockpick/, 'lockpick', ['pick']],
  [/loupe/, 'loupe', ['coin']],
  [/tonic|draught|spirit|\brum\b|wine|cordial|\bale\b|cider|lamp oil|brandy|mead|callis (red|white)|corlett/, 'bottle', ['gel', 'bread']],
  [/\bpie\b|pasty|tart\b|\bpies\b/, 'pie'],
  [/berr/, 'berries'],
  [/\beggs?\b/, 'egg', ['bread', 'gel']],
  [/onion|leek|pumpkin|turnip|garlic|samphire|carrot|cabbage|potato|beet/, 'veg'],
  [/wheat|barley|\boats\b|\brye\b/, 'sheaf'],
  [/crystal|\bgem\b|chip of|garnet|amber\b/, 'gem'],
  [/\bbed\b|table|stool|chair|bench|dresser|settle|cupboard|shelf|shelves|wardrobe/, 'chair', ['log']],
  [/\(block\)|\bblock\b/, 'block'],
];
const STAND_INS = new Set<IconSpec['shape']>(['bread', 'letter', 'gel', 'log', 'ore', 'bar', 'coin', 'pelt', 'fang', 'pick']);
function refine(def: { id: string; name: string; icon: IconSpec }): IconSpec {
  if (!STAND_INS.has(def.icon.shape)) return def.icon;
  const name = def.name.toLowerCase();
  for (const [re, shape, from] of BETTER) {
    if (from && !from.includes(def.icon.shape)) continue;
    // ("Oak logs" are wood, not a log-book; letters stay letters)
    if (shape === 'book' && /\blogs\b/.test(name)) continue;
    if (shape === 'chair' && /reed/.test(name)) continue;
    if (shape === 'scroll' && def.icon.shape === 'letter' && /letter/.test(name)) continue;
    if (re.test(name)) return { ...def.icon, shape };
  }
  return def.icon;
}

/** The picture of an item, taken now: from a model of it, or painted where a browser can't draw one. */
type Def = (typeof ITEMS)[string];
const model = (def: Def): string | null => (def.weapon?.model ? weaponIcon(def.weapon.model) : def.trinket?.model ? offhandIcon(def.trinket.model) : def.armor?.look && def.armor.slot !== 'hands' ? armourIcon(def.armor.slot, def.armor.look) : thingIcon(def));
// (a horse is drawn as its own head, in its coat, with its halter's cloth)
const painted = (def?: Def): string => paint(def?.mount ? { shape: 'horse', a: def.mount.coat, b: def.mount.cloth ?? def.icon.b } : def ? refine(def) : { shape: 'coin', a: '#888888' });

// A list can ask for two hundred pictures at once, and each is some milliseconds' work: the ones not taken yet are handed out blank,
// with the item's name on the end, and filled in a moment later, one or two a frame, wherever they've been put.
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#item:';
const queue: string[] = [], queued = new Set<string>();
let asked = 0;
let half: { id: string; done: () => string | null } | null = null, ticking = false;
function deliver(id: string, url: string): void {
  cache.set(id, url); queued.delete(id);
  for (const im of document.querySelectorAll<HTMLImageElement>(`img[src$="#item:${CSS.escape(id)}"]`)) im.src = url;
}
function tick(): void {
  const end = performance.now() + 7;
  do {
    if (half) { const h = half; half = null; const url = h.done(); if (url) deliver(h.id, url); else if (!cache.has(h.id)) queue.unshift(h.id); if (performance.now() > end) break; }
    const id = queue.shift(); if (!id) break;
    asked = Math.max(0, asked - 1);
    if (cache.has(id)) continue;
    const def = ITEMS[id], r = takeLater(() => model(def));
    if (typeof r === 'function') { half = { id, done: r }; break; }
    deliver(id, r ?? painted(def));
  } while (performance.now() < end);
  ticking = !!(half || queue.length);
  if (ticking) (document.hidden ? setTimeout : requestAnimationFrame)(tick);
}
/** Has pictures of these ready for when they're wanted. */
export function warmIcons(ids: Iterable<string>): void {
  for (const id of ids) if (!cache.has(id) && !queued.has(id) && ITEMS[id] && !ITEMS[id].mount) { queued.add(id); queue.push(id); }
  if (!ticking && queue.length) { ticking = true; setTimeout(tick, 0); }
}
export function itemIcon(id: string): string {
  const url = cache.get(id); if (url) return url;
  const def = ITEMS[id];
  if (!def || def.mount || typeof document === 'undefined') { const p = painted(def); cache.set(id, p); return p; }
  // (what's being looked at now goes before what's only being got ready)
  const i = queued.has(id) ? queue.indexOf(id) : -1; if (i >= asked) { queue.splice(i, 1); queued.delete(id); }
  if (!queued.has(id)) { queued.add(id); queue.splice(asked++, 0, id); }
  if (!ticking) { ticking = true; setTimeout(tick, 0); }
  return BLANK + id;
}
/** The picture itself, at once, for whatever can't wait to be handed it. */
export function itemIconNow(id: string): string { const have = cache.get(id); if (have) return have; const def = ITEMS[id], url = (def && !def.mount ? model(def) : null) ?? painted(def); cache.set(id, url); return url; }

export function shapeIcon(shape: IconSpec['shape'], a: string, b?: string): string {
  const key = `shape:${shape}:${a}:${b ?? ''}`;
  let url = cache.get(key);
  if (!url) { url = paint({ shape, a, b }); cache.set(key, url); }
  return url;
}

/** Ability icons: 16x16 pixel glyphs on a bevelled tile, shown pixelated. */
/** Ten-by-ten glyphs for the calling skills (X = lit), and their colour. */
const GLYPHS: Record<string, [string[], string]> = {
  shield: [['XXXXXXXXXX', 'X........X', 'X..XXXX..X', 'X..X..X..X', 'X..XXXX..X', 'X........X', '.X......X.', '..X....X..', '...X..X...', '....XX....'], '#e8f0ff'],
  bash: [['....XX....', '...XXXX...', '..XXXXXX..', '.XXX..XXX.', 'XXX....XXX', '.XXX..XXX.', '..XXXXXX..', '...XXXX...', 'X...XX...X', '.X......X.'], '#f6ecd0'],
  oath: [['...XXXX...', '.XX....XX.', 'X...XX...X', 'X..X..X..X', 'X.X.XX.X.X', 'X.X.XX.X.X', 'X..X..X..X', 'X...XX...X', '.XX....XX.', '...XXXX...'], '#fff0b0'],
  bleed: [['....X.....', '....X.....', '...XXX....', '...XXX....', '..XXXXX...', '..XXXXX...', '..XXXXX..X', '...XXX...X', '........XX', '.......XX.'], '#ffb0a0'],
  leap: [['.......XX.', '......X..X', '.....X....', '....X.....', '...X......', '..X.......', '.X........', 'X.........', 'XXX....XXX', '.X.XXXX.X.'], '#f6ecd0'],
  redhour: [['..XXXXXX..', '.X......X.', 'X...XX...X', 'X...XX...X', 'X...XXXX.X', 'X........X', 'X........X', '.X......X.', '..XXXXXX..', '..........'], '#ffb0a0'],
  ward: [['....X.....', '...XX..X..', '..XXX.XX..', '.XXXXXXX..', '.XXX.XXXX.', 'XXX...XXX.', 'XX.....XX.', 'XX.....XX.', '.XX...XX..', '..XXXXX...'], '#ffe0a0'],
  bolt: [['......XXX.', '.....XXXXX', '....XXXXXX', '...XXXXXX.', '..XXX.XX..', '.XX.......', 'XX........', 'X.........', '..........', '..........'], '#fff0b0'],
  star: [['....XX....', '....XX....', '...XXXX...', 'XXXXXXXXXX', '.XXXXXXXX.', '..XXXXXX..', '..XXXXXX..', '.XXX..XXX.', '.XX....XX.', 'X........X'], '#fff0b0'],
  dressing: [['...XXXX...', '...XXXX...', '...XXXX...', 'XXXXXXXXXX', 'XXXXXXXXXX', 'XXXXXXXXXX', 'XXXXXXXXXX', '...XXXX...', '...XXXX...', '...XXXX...'], '#f6f6f0'],
  volley: [['X.X.X.....', '.XXX......', '..XXX.....', '...XXX....', '....XXX...', '.....XXX..', '......XXX.', '.......XX.', '..........', '..........'], '#f6ecd0'],
  step: [['..XX......', '..XX......', '.XXXX..XX.', 'X.XX.X.XX.', '..XX..XXXX', '.X..XX.XX.', '.X..X.XX.X', 'X..X..X..X', '.....X..X.', '.....X..X.'], '#c8c8f0'],
  holdfast: [['..XXXXXX..', '.XX....XX.', '.X..XX..X.', '.X..XX..X.', '.X......X.', '..X....X..', '...X..X...', '....XX....', '.XX.XX.XX.', 'XXXXXXXXXX'], '#e8f0ff'],
  shieldthrow: [['......XXX.', '.....XXXXX', '.....X.X.X', '.....XXXXX', '......XXX.', '...X......', '..X.......', '.X........', 'X.........', '..........'], '#e8f0ff'],
  rally: [['....XX....', '....XX....', '..XXXXXX..', '....XX....', '....XX....', '.XX....XX.', 'XXXX..XXXX', '.XX....XX.', '..........', '..XXXXXX..'], '#fff0b0'],
  rend: [['X.........', '.X..X.....', '..X..X..X.', '...X..X..X', '....X..X..', '.....X..X.', '......X..X', '.......X..', '........X.', '.........X'], '#ffb0a0'],
  rush: [['.....XX...', '....XX....', '...XX.....', '..XXXXXX..', '.....XX...', '....XX....', '...XX.....', '..XX......', '.XX.......', 'XX........'], '#ffd0a0'],
  hamstring: [['..X.......', '..XX......', '..X.X.....', '..X..X....', '..X...X...', '..XXXXXX..', '..X.......', '..X....XX.', '..X...X..X', '.XXX...XX.'], '#ffb0a0'],
  firewall: [['..X...X...', '.XX..XX..X', '.XXX.XXX.X', 'XXXXXXXXXX', 'XX.XXX.XXX', 'X...X...XX', '..........', 'XXXXXXXXXX', '.X.X.X.X.X', 'X.X.X.X.X.'], '#ffd080'],
  cinderstep: [['......XX..', '.....XXXX.', '......XX..', '....X.X...', '...X..X...', '......X...', '.....X.X..', '..X.X...X.', '.XXX......', 'XXXXX.....'], '#ffd080'],
  kindle: [['....X.....', '...XX.....', '..XXX..X..', '..XXXX.XX.', '.XXXXXXXX.', '.XXX.XXXX.', 'XXX...XXX.', 'XX.....XX.', 'XX.....XX.', '.XXXXXXX..'], '#fff0a0'],
  snare: [['XXXXXXXXXX', 'X.X.X.X.XX', 'XX.X.X.X.X', 'X.X.X.X.XX', 'XX.X.X.X.X', 'X.X.X.X.XX', 'XX.X.X.X.X', 'X.X.X.X.XX', 'XX.X.X.X.X', 'XXXXXXXXXX'], '#e8dcc0'],
  rain: [['X..X..X..X', '.X..X..X..', '..X..X..X.', 'X..X..X..X', '.X..X..X..', '..X..X..X.', '..........', '.XXXXXXXX.', 'XXXXXXXXXX', '..........'], '#f6ecd0'],
  quickstep: [['.....XX...', '.....XX...', '....XXXX..', '...X.XX.X.', '.....XX...', '....X..X..', '...X....X.', '..........', 'XX..XX..XX', '.XX..XX..X'], '#d0f0c0'],
  riposte: [['X........X', '.X......X.', '..X....X..', '...X..X...', '....XX....', '....XX....', '...X..X...', '..X....X..', '.XX....XX.', 'XX......XX'], '#f6ecd0'],
  // Warden: a shield shouting, a shield over others; Reaver: a falling blade, a drop of blood
  challenge: [['X...XX...X', '.X.XXXX.X.', '..XXXXXX..', 'XXXX..XXXX', '..XX..XX..', '..XX..XX..', '..XXXXXX..', '.X.XXXX.X.', 'X...XX...X', '..........'], '#e8f0ff'],
  cover: [['.XXXXXXXX.', 'XXXXXXXXXX', 'XX......XX', '..........', '..X....X..', '.XXX..XXX.', '..X....X..', '.X.X..X.X.', '.X.X..X.X.', '..........'], '#e8f0ff'],
  finisher: [['........XX', '.......XX.', '......XX..', '.....XX...', 'X...XX....', '.X.XX.....', '..XX......', '.X.X......', 'X...X..XXX', '.....XXXXX'], '#ffd0c0'],
  bloodup: [['....X.....', '....X.....', '...XXX....', '...XXX....', '..XXXXX...', '.XXXXXXX..', '.XXXXXXX..', '.XXXXXXX..', '..XXXXX...', '...XXX....'], '#ffb0a0'],
  // Kindler, Pathfinder, Wizard, Mender, Gravecaller: the second pair of each
  smoulder: [['...X......', '..XX..X...', '..XXX.XX..', '.XXXXXXX..', '.XX.XXXX..', 'XX...XXXX.', 'XX....XXX.', '.XX..XXX..', '..XXXXX...', '..........'], '#ffc080'],
  flashfire: [['X...X...X.', '.X..X..X..', '..X.X.X...', '...XXX....', 'XXXXXXXXXX', '...XXX....', '..X.X.X...', '.X..X..X..', 'X...X...X.', '..........'], '#fff0a0'],
  heartshot: [['X.........', '.X........', '..X.......', '...X......', '....X.XX..', '.....XXXX.', '....XXXXX.', '.....XXX..', '......X...', '..........'], '#ffd0c0'],
  smoke: [['..XX......', '.XXXX.XX..', 'XXXXXXXXX.', '.XXXXXXXXX', '..XXXXXXX.', '...XXX....', '....X.....', '...X......', '..X.......', '.X........'], '#d8d8d8'],
  shatter: [['X...X....X', '.X..X...X.', '..X.X..X..', '....XX....', 'XXXX..XXXX', '....XX....', '..X..X.X..', '.X...X..X.', 'X....X...X', '..........'], '#e8f8ff'],
  frostbite: [['....X.....', '..X.X.X...', '...XXX....', 'XXXXXXXXX.', '...XXX....', '..X.X.X...', '....X.....', '.XX...XX..', 'XXXX.XXXX.', '.XXXXXXX..'], '#e8f8ff'],
  mercy: [['..XX..XX..', '.XXXXXXXX.', 'XXXXXXXXXX', 'XXXXXXXXXX', '.XXXXXXXX.', '..XXXXXX..', '...XXXX...', '....XX....', '..........', '..........'], '#fff0c8'],
  judgement: [['....XX....', '....XX....', 'X...XX...X', '.X..XX..X.', '..XXXXXX..', '..XXXXXX..', '.X..XX..X.', 'X...XX...X', '....XX....', '....XX....'], '#fff0c0'],
  bonespear: [['.........X', '........XX', '.......XX.', '......X...', '.....X....', '....X.....', '...X......', '.XX.......', 'XXX.......', '.X........'], '#f0e8d0'],
  dread: [['..XXXXXX..', '.XXXXXXXX.', 'XX..XX..XX', 'XX..XX..XX', 'XXXXXXXXXX', '.XXX..XXX.', '..XXXXXX..', '..X.XX.X..', '..........', '..........'], '#e8f0d0'],
  // The other elites
  unbroken: [['.XXXXXXXX.', 'XX.XXXX.XX', 'XXX.XX.XXX', 'XXXX..XXXX', 'XXXX..XXXX', 'XXX.XX.XXX', '.XXXXXXXX.', '..XXXXXX..', '...XXXX...', '....XX....'], '#e8f0ff'],
  massacre: [['X..X..X..X', '.X.X..X.X.', '..XXXXXX..', 'XXX....XXX', '..X.XX.X..', '..X.XX.X..', 'XXX....XXX', '..XXXXXX..', '.X.X..X.X.', 'X..X..X..X'], '#ffd0c0'],
  pillar: [['...XXXX...', '..XXXXXX..', '...XXXX...', '...XXXX...', '...XXXX...', '...XXXX...', '..XXXXXX..', '.XXXXXXXX.', 'XXXXXXXXXX', '.X.X..X.X.'], '#ffd080'],
  deadeye: [['...XXXX...', '.XX....XX.', 'X...XX...X', 'X..X..X..X', 'XXX.XX.XXX', 'X..X..X..X', 'X...XX...X', '.XX....XX.', '...XXXX...', '..........'], '#ffe8c0'],
  deepfreeze: [['X...XX...X', '.X..XX..X.', '..XXXXXX..', 'XXXX..XXXX', 'XXX....XXX', 'XXX....XXX', 'XXXX..XXXX', '..XXXXXX..', '.X..XX..X.', 'X...XX...X'], '#e8f8ff'],
  vigil: [['....XX....', '...XXXX...', '..XX..XX..', '.XX.XX.XX.', 'XX.XXXX.XX', '.XX.XX.XX.', '..XX..XX..', '...XXXX...', '....XX....', '..........'], '#fff0c0'],
  plague: [['.X...X..X.', 'X.X.X.XX.X', '.X...X..X.', '...XXXX...', '..XXXXXX..', '.XX.XX.XX.', '.XXXXXXXX.', '..X.XX.X..', '..XXXXXX..', '..........'], '#d8f0a0'],
  // Key 2's: a knife in the back, a hooked bit, an axe raised, a hammer on the ground, a spear swung,
  // an arrow close in, a staff's two ends
  backstab: [['........X.', '.......X..', '......X...', '.....X....', '..XXX.....', '.XXXXX....', 'XXXXXX....', 'XXXXX.....', '.XXX......', '..........'], '#ffd0c0'],
  hook: [['..XXXX....', '.X....X...', 'X......X..', 'X.......X.', '.X.....XX.', '.......X..', '......X...', '.....X....', '....X.....', '...X......'], '#f6ecd0'],
  overhead: [['.XXXXXXX..', 'XXXXXXXXX.', '.XXXXXXX..', '....X.....', '....X.....', '....X.....', '....X.....', '..........', 'X.X.X.X.X.', '.X.X.X.X.X'], '#ffe8a0'],
  groundpound: [['..XXXXXX..', '..XXXXXX..', '....XX....', '....XX....', '....XX....', '..........', 'X...XX...X', '.XX....XX.', 'XXXXXXXXXX', '.X.X..X.X.'], '#e8d8b0'],
  spearsweep: [['......XXX.', '.....XX.X.', '....XX....', '...XX.....', '..XX......', '.XX.......', 'XX........', '..X.X.X...', '.X.......X', '..X.X.X.X.'], '#f6ecd0'],
  pointblank: [['X.........', '.X........', '..X.......', '...X..XX..', '....XXXXX.', '.....XXXXX', '....XXXXX.', '......XX..', '..........', '..........'], '#ffd0a0'],
  staffflurry: [['X........X', 'XX......XX', '.XX....XX.', '..XX..XX..', '...XXXX...', '...XXXX...', '..XX..XX..', '.XX....XX.', 'XX......XX', 'X........X'], '#e8dcc0'],
  // The Prowler: a figure going into shadow, a twisted blade, many cuts, an empty cloak, a thrown fistful,
  // iron spikes, a dripping edge, a tumble, a knife from behind
  slipaway: [['....XX....', '...XXXX...', '....XX....', '..XXXXXX..', '.X.XXXX.X.', '...XXXX...', '...X..X...', '..X....X..', 'X.X.X.X.X.', '.X.X.X.X.X'], '#d8ccff'],
  twist: [['........XX', '.......XX.', '......XX..', '..XXXXX...', '.X..XX....', 'X..XX.X...', '..XX..X...', '.XX...X...', 'XX.XXX....', 'X.........'], '#e8d8ff'],
  thousand: [['X.X.X.X.X.', '.X.X.X.X.X', 'X.X.X.X.X.', '..........', 'X.X.X.X.X.', '.X.X.X.X.X', 'X.X.X.X.X.', '..........', 'X.X.X.X.X.', '.X.X.X.X.X'], '#e8d8ff'],
  vanish: [['..XXXXXX..', '.X......X.', 'X..X..X..X', 'X........X', 'X..XXXX..X', '.X......X.', '..X.XX.X..', '..X....X..', '.X.X..X.X.', 'X...XX...X'], '#d8ccff'],
  pocketsand: [['.X..X...X.', 'X..X..X...', '..X.X..X.X', '.X...X....', '...XXXX...', '..XXXXXX..', '..XXXXXX..', '...XXXX...', '....XX....', '..........'], '#f0e0b0'],
  caltrops: [['..........', '.X....X...', 'XXX..XXX..', '.X....X...', '..........', '....X....X', '...XXX..XX', '....X....X', 'X.........', 'XX........'], '#d8d8d8'],
  poisonblade: [['........XX', '.......XX.', '......XX..', '.....XX...', '....XX....', '...XX.....', '..XX......', '.XX.X.....', 'X...X.....', '....X.....'], '#b8f080'],
  tumble: [['....XXX...', '...X...X..', '..X.....X.', '..X..XX.X.', '...XX..X..', '.........X', 'X......XX.', '.XX..XX...', '...XX.....', '..........'], '#d8ccff'],
  ambush: [['....XX....', '...XXXX...', '....XX....', '..XXXXXX..', 'X.XXXXXX..', '.XX.XX....', '..XXXX....', '...X..X...', '..X....X..', '.X......X.'], '#e8d8ff'],
  hound: [['..........', 'XX........', 'XXX.....X.', '.XXXXXXXX.', '.XXXXXXX..', '.XXXXXXX..', '.X.X..X.X.', '.X.X..X.X.', '..........', '..........'], '#e8d0a8'],
  attune: [['X...XX....', '.X.XXXX...', '..XX..XX..', '.XX....XX.', 'XX..X...XX', 'XX...X..XX', '.XX....XX.', '..XX..XX..', '...XXXX.X.', '....XX...X'], '#e8e0ff'],
  spark: [['.....XX...', '....XX....', '...XX.....', '..XXXXXX..', '.....XX...', '....XX....', '...XX.....', '..XX......', '.XX.......', 'XX........'], '#f0ecff'],
  // The weapon kinds' own (key 3): an axe's bit and its drops, a great axe's turning arc, a hammer
  // ringing, a spear's long head, an arrow at a heel, a staff swept low
  hack: [['..XXXX....', '.XXXXXX...', 'XXXXXXXX..', '.XXXXXXX..', '...XXXXX..', '.....XX...', '....X.X...', '...X..X.X.', '..X.....X.', '.X....X...'], '#ffd0c0'],
  whirl: [['...XXXX...', '.XX....XX.', 'X........X', 'X...XX...X', 'X..X..X..X', '...X..X...', '....XX..X.', '.......XX.', 'XX....XX..', '.XXXXXX...'], '#f6ecd0'],
  bellringer: [['..XXXXXX..', '..XXXXXX..', '...XXXX...', '....XX....', '....XX....', 'X...XX...X', '.X..XX..X.', '....XX....', '.X..XX..X.', 'X...XX...X'], '#fff0c0'],
  longthrust: [['.........X', '........XX', '.......XXX', '......XXX.', '.....XX...', '....XX....', '...XX.....', '..XX......', '.XX.......', 'XX........'], '#f6ecd0'],
  hobble: [['X.........', '.X........', '..X.......', '...X......', '....X.....', '.....XX...', '.....XXX..', '....XXXX..', '....XX.XXX', '....X...XX'], '#e8dcc0'],
  sweep: [['..........', '..........', '..........', 'X.........', '.XX.......', '...XXX....', '......XXXX', '..........', 'X.X..X..X.', '.X.XX.XX.X'], '#e8dcc0'],
  flurry: [['X...X...X.', '.X...X...X', '..X...X...', '...X...X..', 'X...X...X.', '.X...X...X', '..X...X...', '...X...X..', '..........', '..........'], '#f6ecd0'],
  frostbolt: [['.......X.X', '........X.', '......XXX.', '.....XXX..', '....XXX...', '...XXX....', '..XXX.....', '.XX.......', 'XX........', 'X.........'], '#e8f8ff'],
  icebarrier: [['....XX....', '...XXXX...', '..XX..XX..', '.XX.XX.XX.', 'XX.XXXX.XX', 'XX.XXXX.XX', '.XX.XX.XX.', '..XX..XX..', '...XXXX...', '....XX....'], '#e8f8ff'],
  blizzard: [['X...X...X.', '.X.X.X.X.X', 'X...X...X.', '..X...X...', '.X.X.X.X.X', '..X...X...', 'X...X...X.', '.X.X.X.X.X', 'X...X...X.', '..........'], '#f0faff'],
  blink: [['X.X.X.....', '.........X', '........XX', '.......XXX', '......XXXX', '........XX', '.......X.X', '......X...', '.....X....', '....X.....'], '#e0d8ff'],
  icelance: [['.........X', '........XX', '.......XX.', '......XX..', '.....XX...', '....XX....', '...XX.....', '..XX......', '.XX.......', 'X.........'], '#e8f8ff'],
  frostnova: [['X...X...X.', '.X..X..X..', '..X.X.X...', '...XXX....', 'XXXXXXXXX.', '...XXX....', '..X.X.X...', '.X..X..X..', 'X...X...X.', '..........'], '#f0faff'],
  // The Gravecaller's: a drop drawn off, a skull, a hand out of the ground, a ribcage, two hands, spreading rot
  siphon: [['....X.....', '...XX.....', '...XXX....', '..XXXX..X.', '..XXXXX.X.', '.XXXXXX.X.', '.XXXXXX...', '..XXXX..X.', '...XX...X.', '..........'], '#f0c0c0'],
  wither: [['...XXXX...', '..XXXXXX..', '.XX.XX.XX.', '.XX.XX.XX.', '.XXXXXXXX.', '..XXXXXX..', '..X.XX.X..', '..XXXXXX..', '...X..X...', '..........'], '#e0ecd0'],
  raise: [['..X.X.X...', '..X.X.X.X.', '..X.X.X.X.', '..XXXXXXX.', 'X.XXXXXXX.', 'XXXXXXXX..', '.XXXXXX...', '..XXXX....', 'XXXXXXXXXX', 'X.X.X.X.X.'], '#e8e4d0'],
  boneward: [['XXXXXXXXXX', 'X...XX...X', 'X.XXXXXX.X', 'X...XX...X', 'X.XXXXXX.X', '.X..XX..X.', '.X.XXXX.X.', '..X.XX.X..', '...XXXX...', '..........'], '#ece6d4'],
  gravegrip: [['X.X....X.X', 'X.X.X..X.X', 'XXX.X..XXX', '.XXXX.XXX.', '..XX..XX..', '..XX..XX..', '..XX..XX..', 'XXXXXXXXXX', 'X.X.X.X.X.', '..........'], '#e0dccc'],
  graverot: [['X.......X.', '...XX.....', '..XXXX..X.', '.XXXXXX...', '.XXXXXX..X', '..XXXX....', 'X..XX..X..', '.......XX.', '..X....XX.', '..........'], '#c8e0a0'],
  // The Mender's: a cross of light, a lantern, a hallowed ring, a ward, a starburst, a rising spiral
  mend: [['....XX....', '....XX....', '....XX....', 'XXXXXXXXXX', 'XXXXXXXXXX', '....XX....', '....XX....', '....XX....', '....XX....', '..........'], '#fff4d0'],
  lanternlight: [['....XX....', '...X..X...', '..XXXXXX..', '..X.XX.X..', '..XXXXXX..', '..X.XX.X..', '..XXXXXX..', '...XXXX...', '..........', '..........'], '#fff0b0'],
  sanctuary: [['...XXXX...', '.XX....XX.', '.X..XX..X.', 'X..XXXX..X', 'X..XXXX..X', 'X...XX...X', '.X......X.', '.XX....XX.', '...XXXX...', '..........'], '#fff0c0'],
  lampward: [['XXXXXXXXXX', 'X........X', 'X...XX...X', 'X..XXXX..X', 'X..XXXX..X', '.X..XX..X.', '.X......X.', '..X....X..', '...XXXX...', '..........'], '#fff4d0'],
  // The interrupts (key 9): a sword turned to strike with the pommel, an arrow pinning to a stake, a spell struck through
  // A caster's staff: the light attack's small bolt, and the heavy bolt with its tail
  mote: [['..........', '..........', '...XXXX...', '..XXXXXX..', '..XXXXXX..', '..XXXXXX..', '..XXXXXX..', '...XXXX...', '..........', '..........'], '#ffe8b0'],
  heavybolt: [['......XXXX', '.....XXXXX', '....XXXXXX', '...XXXXXX.', '..XXXXXX..', '.XXXXX....', '.XXX......', 'XX........', 'X.........', '..........'], '#ffd8a0'],
  pommel: [['....XX....', '....XX....', '....XX....', '....XX....', '..XXXXXX..', '....XX....', '....XX....', '...XXXX...', 'X..XXXX..X', '.X..XX..X.'], '#f6ecd0'],
  pinshot: [['........X.', '........X.', '.X......X.', '..X.....X.', 'XXXXXXXXXX', '..X.....X.', '.X......X.', '........X.', '........X.', '........X.'], '#e8f0c8'],
  quell: [['..XXXXXX..', '.XX....XXX', 'XX....XXXX', 'X....XXX.X', 'X...XXX..X', 'X..XXX...X', 'X.XXX....X', 'XXXX....XX', 'XXX....XX.', '..XXXXXX..'], '#d8ecff'],
  rebuke: [['X...XX...X', '.X..XX..X.', '..X.XX.X..', '...XXXX...', 'XXXXXXXXXX', 'XXXXXXXXXX', '...XXXX...', '..X.XX.X..', '.X..XX..X.', 'X...XX...X'], '#fff8e0'],
  restore: [['....XXX...', '...X...X..', '..X..X..X.', '..X.X.X.X.', '..X.X..X..', '..X..XX...', '...X......', '....XXXX..', '..........', '..........'], '#f0f8d0'],
  sunder: [['...XXXX...', '...XXXX...', '....XX....', '....XX....', '....XX....', '....XX....', '..........', '.X..XX..X.', 'XXXXXXXXXX', '.X.X..X.X.'], '#f6ecd0'],
};

export function abilityIcon(kind: string): string {
  const key = 'ability:' + kind;
  let url = cache.get(key);
  if (url) return url;
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const x = c.getContext('2d')!;
  const tones: Record<string, [string, string, string]> = {
    strike: ['#c4553a', '#8a2e1c', '#5a1a0e'], cleave: ['#d88a3a', '#9a5a1c', '#5a320c'], wind: ['#6ab04a', '#3f7a2a', '#204a14'],
    roll: ['#4a8ac8', '#2a5a8a', '#163452'], eat: ['#c8a050', '#8a6a2a', '#4a3a14'],
    mote: ['#c86ad8', '#8a3a9a', '#4a1a5a'], heavybolt: ['#c86ad8', '#8a3a9a', '#4a1a5a'],
    pommel: ['#8a6a9a', '#5a3a6a', '#2e1a3a'], pinshot: ['#8a6a9a', '#5a3a6a', '#2e1a3a'], quell: ['#8a6a9a', '#5a3a6a', '#2e1a3a'],
    shield: ['#6a9ad0', '#3a6aa0', '#1a3a60'], bash: ['#7a8aa8', '#4a5a78', '#262e44'], oath: ['#d8b860', '#9a7a30', '#5a4414'],
    bleed: ['#c84040', '#8a1e1e', '#4a0c0c'], leap: ['#d86a3a', '#9a3a1a', '#5a1e0a'], redhour: ['#a82a2a', '#6a1010', '#3a0606'],
    ward: ['#e09040', '#a85a1a', '#5a2e0a'], bolt: ['#f0a040', '#b0601a', '#60300a'], star: ['#6a5ab0', '#3a2a78', '#1a1440'],
    dressing: ['#7ab060', '#4a7a34', '#24441a'], volley: ['#8ab060', '#5a7a34', '#2e441a'], step: ['#5a5a7a', '#34344a', '#1a1a28'],
    holdfast: ['#6a9ad0', '#3a6aa0', '#1a3a60'], shieldthrow: ['#7a8aa8', '#4a5a78', '#262e44'], rally: ['#d8b860', '#9a7a30', '#5a4414'],
    rend: ['#c84040', '#8a1e1e', '#4a0c0c'], rush: ['#d86a3a', '#9a3a1a', '#5a1e0a'], hamstring: ['#a83a3a', '#6a1a1a', '#3a0a0a'],
    firewall: ['#e07030', '#a84010', '#5a2006'], cinderstep: ['#c86a30', '#8a4010', '#4a2006'], kindle: ['#f0b040', '#b07010', '#603a06'],
    snare: ['#8a7a50', '#5a4a2a', '#2e2614'], rain: ['#6a8ab0', '#3a5a7a', '#1a2e44'], quickstep: ['#5a9a6a', '#2e6a3a', '#163a1e'],
    riposte: ['#9aa4b4', '#5a6474', '#2a3040'], flurry: ['#b4a48a', '#74644a', '#403420'], sunder: ['#a8784a', '#6a4422', '#3a220e'],
    challenge: ['#5a8ac0', '#2e5a90', '#163056'], cover: ['#7a9ac0', '#4a6a90', '#243a56'], finisher: ['#b83a2a', '#7a1e14', '#420c06'], bloodup: ['#c02a2a', '#801414', '#480808'],
    smoulder: ['#c8582a', '#8a3010', '#481806'], flashfire: ['#f0a030', '#b06010', '#603006'], heartshot: ['#8a6a4a', '#5a422a', '#2e2214'], smoke: ['#7a7a7a', '#4a4a4a', '#262626'],
    shatter: ['#6ab0e0', '#2a70a8', '#123a5a'], frostbite: ['#5a90c8', '#2a5a90', '#122e4a'], mercy: ['#e0c070', '#a08030', '#5a4414'], judgement: ['#e8c860', '#a88a20', '#5a480c'],
    bonespear: ['#8a8070', '#5a5244', '#2e2a22'], dread: ['#4a5a3e', '#2c3824', '#141c10'],
    unbroken: ['#6a9ad0', '#3a6aa0', '#1a3a60'], massacre: ['#b83a2a', '#7a1e14', '#420c06'], pillar: ['#e07030', '#a84010', '#5a2006'], deadeye: ['#8a7a50', '#5a4a2a', '#2e2614'],
    deepfreeze: ['#5ab0e0', '#2a78b0', '#14405e'], vigil: ['#d8b860', '#9a7a30', '#5a4414'], plague: ['#6a8a3a', '#3e5a1e', '#1e2e0c'],
    backstab: ['#8a3a3a', '#5a1e1e', '#300c0c'], hook: ['#8a7a6a', '#5a4e42', '#2e2822'], overhead: ['#a88a4a', '#6a5426', '#3a2c10'], groundpound: ['#9a8a6a', '#645840', '#342e20'],
    spearsweep: ['#7a8a9a', '#4a5664', '#262c34'], pointblank: ['#9a6a3a', '#64421e', '#34220c'], staffflurry: ['#8a7a5a', '#5a4e36', '#2e281a'],
    slipaway: ['#5a4a7a', '#34284a', '#1a1426'], twist: ['#6a5a8a', '#3e3058', '#1e182e'], thousand: ['#7a6a9a', '#4a3e68', '#241e36'], vanish: ['#4a4060', '#2a243a', '#14101e'], pocketsand: ['#9a8a5a', '#645a36', '#342e1a'],
    caltrops: ['#6a6a6a', '#424242', '#222222'], poisonblade: ['#5a8a3a', '#34581e', '#1a2e0c'], tumble: ['#6a5a8a', '#3e3058', '#1e182e'], ambush: ['#3a3050', '#221c30', '#100c18'],
    hound: ['#8a6a4a', '#5a422a', '#2e2214'],
    attune: ['#6a7ab8', '#3e4a88', '#1e264a'], spark: ['#7a6ac8', '#4a3e98', '#241e54'],
    hack: ['#a84a3a', '#6a2a1e', '#3a140c'], whirl: ['#9a8a6a', '#5e5440', '#302a1e'], bellringer: ['#b8a060', '#7a6430', '#423414'],
    longthrust: ['#8a9aa8', '#56626e', '#2a3038'], hobble: ['#7a9a5a', '#4a6a34', '#24361a'], sweep: ['#a89070', '#6a5640', '#382c1e'],
    frostbolt: ['#5ab0e0', '#2a78b0', '#14405e'], icebarrier: ['#7ac8e8', '#3a88b0', '#1a4862'], blizzard: ['#8aa8d0', '#4a6a98', '#24365a'],
    blink: ['#8a7ad0', '#5a4aa0', '#2e245a'], icelance: ['#4aa0d0', '#1a6a9a', '#0c3654'], frostnova: ['#6ac0e0', '#2a80a8', '#124460'],
    mend: ['#d8b860', '#9a7a30', '#5a4414'], lanternlight: ['#e0b850', '#a07a20', '#5a420c'], sanctuary: ['#c8a860', '#8a6a2a', '#4a3a14'],
    lampward: ['#b0a070', '#7a6a3a', '#40381a'],
    siphon: ['#a83038', '#6a1820', '#380c10'], wither: ['#6a8a4a', '#3e5a2a', '#1e2e14'], raise: ['#5a5a6a', '#34343e', '#18181e'],
    boneward: ['#8a8070', '#5a5244', '#2e2a22'], gravegrip: ['#4a5a3e', '#2c3824', '#141c10'], graverot: ['#7a8a3a', '#4a5a1e', '#24300c'], rebuke: ['#e0c070', '#a08030', '#5a4414'], restore: ['#9ab060', '#6a7a34', '#3a441a'],
  };
  const [hi, mid, lo] = tones[kind];
  x.fillStyle = mid; x.fillRect(0, 0, 16, 16);
  x.fillStyle = hi; x.fillRect(0, 0, 16, 1); x.fillRect(0, 0, 1, 16);
  x.fillStyle = lo; x.fillRect(0, 15, 16, 1); x.fillRect(15, 0, 1, 16);
  const p = (col: string, pts: [number, number][]) => { x.fillStyle = col; for (const [a, b] of pts) x.fillRect(a, b, 1, 1); };
  const W = '#f6ecd0', D = '#1a120c';
  if (kind === 'strike') {
    const blade: [number, number][] = []; for (let i = 0; i < 8; i++) blade.push([5 + i, 10 - i], [6 + i, 10 - i]);
    p(D, blade.map(([a, b]) => [a, b + 1] as [number, number])); p(W, blade);
    p('#c8a040', [[3, 10], [4, 10], [5, 11], [5, 12], [6, 12]]); p('#6a3a1c', [[3, 12], [2, 13]]);
  } else if (kind === 'cleave') {
    const ring: [number, number][] = [[6,3],[7,3],[8,3],[9,3],[10,4],[11,5],[12,6],[12,7],[12,8],[12,9],[11,10],[10,11],[9,12],[8,12],[7,12],[6,12],[5,11],[4,10],[3,9],[3,8],[3,7]];
    p(D, ring.map(([a, b]) => [a + 1, b + 1] as [number, number])); p(W, ring); p(W, [[2,6],[3,6],[4,6],[3,5]]);
  } else if (kind === 'wind') {
    const heart: [number, number][] = [];
    const rows = ['.XX..XX.', 'XXXXXXXX', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...'];
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'X') heart.push([4 + i, 4 + j]); }));
    p(D, heart.map(([a, b]) => [a + 1, b + 1] as [number, number])); p(W, heart);
    p('#3f7a2a', [[7, 6], [8, 6], [7, 7], [8, 7], [6, 7], [9, 7], [7, 8], [8, 8]]);
  } else if (kind === 'roll') {
    const arc: [number, number][] = [[4,9],[4,8],[4,7],[5,6],[5,5],[6,4],[7,4],[8,4],[9,4],[10,5],[11,6],[11,7],[11,8],[10,9],[9,10],[8,11],[7,11]];
    p(D, arc.map(([a, b]) => [a + 1, b + 1] as [number, number])); p(W, arc); p(W, [[6,10],[6,11],[6,12],[7,12],[8,12],[5,11]]);
  } else if (GLYPHS[kind]) {
    const [rows, col] = GLYPHS[kind];
    const pts: [number, number][] = [];
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'X') pts.push([3 + i, 3 + j]); }));
    p(D, pts.map(([a, b]) => [a + 1, b + 1] as [number, number])); p(col, pts);
  } else {
    const loaf: [number, number][] = []; for (let i = 3; i < 13; i++) for (let j = 6; j < 11; j++) if (!((i === 3 || i === 12) && (j === 6 || j === 10))) loaf.push([i, j]);
    p(D, loaf.map(([a, b]) => [a + 1, b + 1] as [number, number])); p('#e8c070', loaf); p('#a8783a', [[5,7],[6,8],[8,7],[9,8],[11,7]]); p('#fff0c0', [[4,7],[5,6],[6,6]]);
  }
  url = c.toDataURL();
  cache.set(key, url);
  return url;
}
