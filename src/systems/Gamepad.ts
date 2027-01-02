import type { Input } from './Input';
import { PadKeyboard, typable } from './PadKeyboard';
import { PadMenu } from './PadMenu';
import type { EmoteWheel } from '../ui/emoteWheel';

// A controller, laid out the way ESO's console controls are (owner 2026-11-12: "improve controller support where needed to
// match ESO controls"). It drives the game through the same keys the keyboard does (Input.hold / tap), so everything the
// keyboard can do, the pad can, and the options' key moves follow it.
//
//   Left stick: move. Right stick: the camera. L3: sprint (toggle). R3: first person and back (a click, as most games' camera button); held, the next target; held and pushed up or down, the camera closer or further.
//   RT: attack (skill 1). LT: block, held. LT + A: dodge roll.
//   X, Y, B, RB: skills 2 to 5. Hold LB: X, Y, B are skills 6 to 8; LB + RB is skill 8 (the ultimate, as ESO's).
//   A: talk to or use what's in reach, or jump. D-pad: up, the quick slot (food); down, the horse; left, your light;
//   right, sheathe or draw. Start: the menu (closes a window). View: the map. LB + Start: the pack; LB + View: the journal.
//   In a conversation: the D-pad or the left stick moves up and down the answers, A takes the one picked out, X and Y
//   take the second and third straight off, B leaves. In a window (PadMenu): the D-pad or left stick moves a gold ring
//   from one thing to the next, A presses it, B closes, LB and RB change tab, left and right work sliders and choices,
//   the right stick scrolls. The title and character screens work the same way.
//   Hold LB with the D-pad for the other windows: up, skills; down, the group finder; left, companions; right, social;
//   LB and L3, talents (owner 2026-11-13: "U isn't companions on a controller").
//   Steering (owner 2026-11-27: "whole game needs to be controller supported"): on Cocky Road, at a ship's helm and at
//   the oars, the left stick and the D-pad are the arrow keys (a flick is one hop, or a notch of sail); at the helm X
//   fires to port, B to starboard, RT toward where you look, Y the chasers; A goes over the side, B gives up a run.
//   Building, on your lot or about the house: A sets down, X digs out or picks up, Y turns, B stops.
//   Swimming: LT dives. LB and R3: sneak. Fishing: A held reels the line in (it was only ever a tap).
//   Typing: a keyboard comes up on the screen for any box you type in (PadKeyboard). LB + A: the chat, with the emotes
//   along the top; or, if someone's asked you something (a group, a trade, a roll for loot), it takes you to the answer.
//   In the pack, X locks a thing so it can't be sold, Y marks it junk, LT + A drops it. On the map the right stick moves
//   it, LT and RT zoom, X sets a waypoint (or picks the waymark) in the middle, Y goes back to you.
//   With a player close in front of you, LB + A is what you'd say or do to them. LB + RT: the songbook.
//   LB + LT held: the emote wheel. Either stick picks, letting LT go does it; RB and the D-pad change page, X puts one on
//   your own page. Let go without picking and it stays, for A.
//   LB with the right stick up and down: the camera in and out. Building: LB and RB go through what you've got to lay.
//   Festival games, picking a lock: A is the throw, the cut or the pin; the carol bells' four are the D-pad or X, A, Y, B.
//   While the pad is what you're using, the prompts, the bar and the menu buttons show its buttons (Hud.setPadMode);
//   a key or the mouse puts them back.

const DEAD = 0.2;
/** Standard-mapping button indexes. */
const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, VIEW = 8, START = 9, L3 = 10, R3 = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;

/** Things over the play screen that aren't windows (Hud's panels) but have buttons or keys of their own. */
const OVER = '#pmenu.show, #lockpick, .fg, #arrestpanel, #bankpanel, #plantray, #mountpick, .lglass, #postcard.show, .bout-shout';
/** Questions that don't stop the game: LB + A goes to them. */
const ASKED = '#askbox.show, #loot-rolls .lr-btns';
const shown = (e: HTMLElement): boolean => e.isConnected && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
const popup = (): HTMLElement | null => [...document.querySelectorAll<HTMLElement>(ASKED)].find(shown) ?? null;
/** A key as the festival games and the locks hear it: they listen to the window themselves, not through Input. */
const press = (code: string): void => { for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code, key: code === 'Space' ? ' ' : code.replace(/^(Digit|Key)/, ''), bubbles: true, cancelable: true })); };

export interface PadHost {
  rotate(dx: number, dy: number): void;
  /** A window open (inventory, map, options...). */
  windowOpen(): boolean;
  inDialogue(): boolean;
  /** Something in reach to talk to or use (the E prompt is showing). */
  canInteract(): boolean;
  /** Steering something with the arrow keys rather than walking: Cocky Road, a ship's helm, the oars. */
  /** At the Basket Ball court: in a game, or at the card that picks one. */
  court?(): 'play' | 'menu' | null;
  steering?(): 'cocky' | 'helm' | 'row' | null;
  /** Building on your lot or arranging the house. */
  building?(): boolean;
  swimming?(): boolean;
  /** A snowball fight on: RT throws. */
  snowballs?(): boolean;
  /** The map, open on the screen. */
  map?(): { pan(dx: number, dy: number): void; zoom(k: number): void; pick(): void; home(): void } | null;
  /** Turn the open journal's page, on (1) or back (-1): false if it isn't open, or there's no more of it. */
  turnPage?(by: number): boolean;
  /** The journal's open (its pages turn; nothing in it scrolls). */
  reading?(): boolean;
  /** The camera a step in or out. */
  zoom?(step: number): void;
  /** The emote wheel (LB + LT). */
  wheel?(): EmoteWheel | null;
  openWheel?(): boolean;
  /** The emotes, for the chat's keyboard. */
  emotes?(): { label: string; text: string }[];
  /** A button's name on this maker's pad. */
  label?(b: string): string;
  /** Turn the figure on show: in your pack window, or while you're making a character. */
  spin?(by: number): void;
  /** On a mount in the air: LT brings it down. */
  flying?(): boolean;
  /** The player you're looking at, if there's one close: what you'd say or do to them. True if there was. */
  meet?(): boolean;
  /** Seen a pad for the first time: say how it's laid out. */
  hello(name: string): void;
  /** Into first person and out again (R3). */
  toggleView?(): void;
  /** The pad has become (or stopped being) what you're playing with: show its buttons, or the keys. */
  padMode(on: boolean, id?: string): void;
}

export class Gamepad {
  private prev: boolean[] = [];
  private sprint = false;
  private seen = false;
  /** The ring in menus, and how long till a held direction steps again. */
  private menu = new PadMenu();
  private navRepeat = -1;
  private navDir: [number, number] | null = null;
  /** Keys held down for a button, so they're let go with it. */
  private holding = new Map<number, string>();

  private using = false;
  /** Holding the stick up or down in a conversation: seconds till the next answer. */
  private dlgRepeat = -1;
  /** Seconds R3 has been held: a click is the view, held it is the next target. */
  private r3Held = -1;
  /** R3 let go of: first person or back. Held still a while: the next target. Pushed up or down while it's held: closer or further (update). */
  private clickView(held: boolean, pressed: boolean, dt: number, target: boolean): void {
    if (pressed) this.r3Held = 0;
    if (this.r3Held < 0) return;
    if (!held) { this.host.toggleView?.(); this.r3Held = -1; }
    else if ((this.r3Held += dt) >= 0.45) { if (target) this.input.tap('Tab'); this.r3Held = -1; }
  }
  private zoomT = 0;
  /** Seconds till a held right stick turns the journal's next page. */
  private leafT = 0;
  /** The pop-up LB + A took you to, while you answer it. */
  private reach: HTMLElement | null = null;
  /** A box you put the keyboard away from: it stays away till you leave it. */
  private noKb: Element | null = null;
  private kb = new PadKeyboard((f) => (f.matches('.cb-input') ? this.host.emotes?.() ?? [] : []), (b) => this.host.label?.(b) ?? b);
  constructor(private input: Input, private host: PadHost) {
    // a key or the mouse in use again: the keys back on the screen
    const off = (e: Event) => { if (this.using && e.isTrusted) { this.using = false; this.host.padMode(false); this.menu.clear(); this.kb.close(false); } };
    addEventListener('keydown', off, true);
    addEventListener('mousedown', off, true);
  }
  private padId = '';
  private use(): void { if (!this.using) { this.using = true; this.host.padMode(true, this.padId); } }

  /** menuOnly: not playing (the title and character screens): the stick and buttons only ever work the menus. */
  poll(dt: number, menuOnly = false): void {
    const pads = navigator.getGamepads?.() ?? [];
    const pad = [...pads].find((p) => p && p.connected && p.mapping === 'standard') ?? [...pads].find((p) => p && p.connected);
    if (!pad) { this.release(); return; }
    if (!this.seen) { this.seen = true; this.host.hello(pad.id); }
    const btn = (i: number) => { const b = pad.buttons[i]; return !!b && (b.pressed || b.value > 0.5); };
    const was = (i: number) => !!this.prev[i];
    const down = (i: number) => btn(i) && !was(i);
    const ax = (i: number) => { const v = pad.axes[i] ?? 0; return Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD); };
    const I = this.input;
    this.padId = pad.id;
    if (pad.buttons.some((b) => b.pressed) || pad.axes.some((v) => Math.abs(v) > 0.5)) this.use();
    // (what's aimed with the mouse is aimed with the middle of the view)
    if (this.using) { I.mouseX = innerWidth / 2; I.mouseY = innerHeight / 2; }
    // The storybook at the start: A turns the page; B or Start skips it, or the flight over the land
    if (menuOnly && document.querySelector('.fe-prologue, .fe-intro, .cine')) {
      this.menu.clear();
      if (down(A)) press('Space');
      if (down(B) || down(START)) press('Escape');
      this.remember(pad);
      return;
    }
    const ui = this.host.windowOpen(), talk = this.host.inDialogue();
    /** A held direction: at once, then again and again while it's held. */
    const steps = (go: (d: [number, number]) => void): boolean => {
      const sx = ax(0), sy = ax(1);
      const dir: [number, number] | null = down(UP) ? [0, -1] : down(DOWN) ? [0, 1] : down(LEFT) ? [-1, 0] : down(RIGHT) ? [1, 0] : null;
      const stick: [number, number] | null = Math.hypot(sx, sy) > 0.6 ? (Math.abs(sx) > Math.abs(sy) ? [Math.sign(sx), 0] : [0, Math.sign(sy)]) : null;
      if (dir) { go(dir); this.navRepeat = 0.4; this.navDir = dir; }
      else if (btn(UP) || btn(DOWN) || btn(LEFT) || btn(RIGHT) || stick) {
        const d = stick ?? this.navDir;
        if (!d) return false;
        if (this.navRepeat < 0 || (stick && this.navDir && (stick[0] !== this.navDir[0] || stick[1] !== this.navDir[1]))) { go(d); this.navRepeat = 0.4; this.navDir = d; }
        else if ((this.navRepeat -= dt) <= 0) { go(d); this.navRepeat = 0.14; } // (held: on down the list)
      } else { this.navRepeat = -1; this.navDir = null; return false; }
      return true;
    };

    // Typing: the keyboard on the screen has the pad while it's up
    const box = document.activeElement;
    if (box !== this.noKb) this.noKb = null;
    if (this.using && !this.kb.open && typable(box) && box !== this.noKb && !(box as HTMLInputElement).readOnly) this.kb.show(box);
    if (this.kb.open) {
      I.moveX = I.moveY = 0;
      this.letGo();
      steps((d) => this.kb.move(d));
      if (down(A)) this.kb.press();
      if (down(X)) this.kb.back();
      if (down(Y)) this.kb.space();
      if (down(LB)) this.kb.shift();
      if (down(RB)) this.kb.sign();
      if (down(START)) this.kb.done();
      if (down(B)) { this.noKb = box; this.kb.close(); }
      this.remember(pad);
      return;
    }

    // The emote wheel
    const W = this.host.wheel?.();
    if (W?.open && this.using) {
      I.moveX = I.moveY = 0;
      this.letGo();
      const lx = ax(0), ly = ax(1), wx = ax(2), wy = ax(3);
      if (Math.hypot(wx, wy) > Math.hypot(lx, ly)) W.tilt(wx, wy); else W.tilt(lx, ly);
      if (W.held && !btn(LT)) W.letGo();
      else if (down(A)) W.choose();
      else if (down(X)) W.put();
      else if (down(B) || down(START)) W.back();
      else if (down(RB) || down(RIGHT)) W.turn(1);
      else if (down(LB) || down(LEFT)) W.turn(-1);
      this.remember(pad);
      return;
    }

    // A festival game, a lock, the bank, an arrest: things over the play screen with their own buttons, or their own keys
    const over = menuOnly || !this.using ? null : this.overlay(ui);
    if (over) {
      const live = over.matches('.fr-live'), lanes = !!over.querySelector('.fr-lane');
      const btns = [...over.querySelectorAll<HTMLElement>('button, input, textarea, select, [data-it]')].some((b) => !b.matches('.fr-throw') && shown(b));
      if (!btns) {
        this.menu.clear();
        if (lanes) { [[LEFT, X], [DOWN, A], [UP, Y], [RIGHT, B]].forEach((bs, i) => { if (bs.some((b) => down(b))) press('Digit' + (i + 1)); }); if (down(START)) press('Escape'); }
        else { if (down(A) || down(RT)) press('Space'); if (down(B) || down(START)) press('Escape'); }
        const rx = ax(2), ry = ax(3);
        if (rx || ry) this.host.rotate(rx * 650 * dt, ry * 420 * dt);
        // (skating, you're on your own feet the while)
        if (live && !I.stick) { I.moveX = ax(0); I.moveY = ax(1); } else { I.moveX = I.moveY = 0; this.letGo(); }
        this.remember(pad);
        return;
      }
      I.moveX = I.moveY = 0;
      this.letGo();
      this.menu.windowed = false; this.menu.scope = over;
      if (!steps((d) => this.menu.move(d)) && this.using) this.menu.keep();
      if (down(A)) this.menu.press();
      if (down(LB)) this.menu.tab(-1);
      if (down(RB)) this.menu.tab(1);
      const ry = ax(3); if (ry) this.menu.scroll(ry * 900 * dt);
      if (down(B) || down(START)) {
        const shut = over.querySelector<HTMLElement>('.pc-x, .lg-done, .fg-done, .no, .x, .close, [data-close], [data-done]');
        if (over.matches('#pmenu')) over.classList.remove('show');
        else if (over === this.reach) this.reach = null;
        else if (shut && !over.matches('#bankpanel, #plantray, #mountpick')) shut.dispatchEvent(over.matches('.fg') ? new PointerEvent('pointerdown', { bubbles: true, cancelable: true }) : new MouseEvent('click', { bubbles: true }));
        else if (over.matches('.fg')) press('Escape');
        else I.tap('Escape');
      }
      this.remember(pad);
      return;
    }
    this.menu.scope = null;

    // In a window, or on the title and character screens: a ring picks out one thing at a time (PadMenu)
    if ((ui || menuOnly) && !talk) {
      I.moveX = I.moveY = 0;
      this.menu.windowed = ui && !menuOnly;
      const book = !menuOnly && !!this.host.reading?.();
      // (in the journal, going on past the last thing on a page turns it)
      if (!steps((d) => { if (!this.menu.move(d) && d[0] && book) this.host.turnPage?.(d[0]); }) && this.using) this.menu.keep();
      const map = menuOnly ? null : this.host.map?.() ?? null, pack = this.menu.onSlot();
      if (down(A)) this.menu.press({ shiftKey: pack && btn(LT) });
      if (pack && down(X)) this.menu.press({ altKey: true });
      if (pack && down(Y)) this.menu.press({ ctrlKey: true });
      if (map) {
        // the map: the right stick moves it, the triggers zoom
        const mx = ax(2), my = ax(3), z = (pad.buttons[RT]?.value ?? 0) - (pad.buttons[LT]?.value ?? 0);
        if (mx || my) map.pan(mx * 900 * dt, my * 900 * dt);
        if (Math.abs(z) > 0.1) map.zoom(Math.exp(z * 1.8 * dt));
        if (down(X)) { map.pick(); this.menu.prefer('.wm-go .btn'); }
        if (down(Y)) map.home();
      }
      if (down(LB)) this.menu.tab(-1);
      if (down(RB)) this.menu.tab(1);
      const ry = ax(3);
      if (book) {
        // LT and RT turn the page, and so does a push of the right stick either way
        const push = Math.abs(ax(2)) > Math.abs(ry) ? ax(2) : ry;
        if (down(RT)) this.host.turnPage?.(1); else if (down(LT)) this.host.turnPage?.(-1);
        this.leafT -= dt;
        if (Math.abs(push) < 0.4) this.leafT = 0; else if (this.leafT <= 0) { this.host.turnPage?.(Math.sign(push)); this.leafT = 0.45; }
      } else if (ry && !map) this.menu.scroll(ry * 900 * dt);
      if (ax(2) && !map && !book) this.host.spin?.(ax(2) * 3 * dt);
      if (down(B) || down(START)) I.tap('Escape');
      if (down(VIEW) && !menuOnly) I.tap('KeyM');
      this.remember(pad);
      return;
    }
    this.menu.clear();

    // Moving and looking (a touch stick in use keeps the stick)
    if (!I.stick) { I.moveX = ax(0); I.moveY = ax(1); }
    const rx = ax(2), ry = ax(3);
    // (LB held, up and down on the right stick brings the camera in and out)
    // (so does the stick held in and pushed up or down: owner, New Year's Day 2027, "like in eso on controller")
    const inOut = (btn(LB) || btn(R3)) && Math.abs(ry) > 0.4 && Math.abs(ry) > Math.abs(rx);
    if (inOut && btn(R3)) this.r3Held = -1;
    if (inOut) { if ((this.zoomT -= dt) <= 0) { this.host.zoom?.(Math.sign(ry)); this.zoomT = 0.09; } }
    else { this.zoomT = 0; if (rx || ry) this.host.rotate(rx * 650 * dt, ry * 420 * dt); }
    if (down(L3) && !btn(LB)) this.sprint = !this.sprint;
    if (Math.hypot(ax(0), ax(1)) < 0.1) this.sprint = false;
    const court = this.host.court?.() ?? null; // (Basket Ball: either trigger is turbo)
    this.hold(L3 + 100, 'ShiftLeft', this.sprint || (court === 'play' && (btn(LT) || btn(RT))));

    // Steering: the stick and the D-pad are the arrow keys, and the face buttons are the helm's (or the cockerel's)
    const steer = this.host.steering?.() ?? null;
    const sx = ax(0), sy = ax(1);
    this.hold(240, 'ArrowUp', !!steer && (sy < -0.5 || btn(UP)));
    this.hold(241, 'ArrowDown', !!steer && (sy > 0.5 || btn(DOWN)));
    this.hold(242, 'ArrowLeft', !!steer && (sx < -0.5 || btn(LEFT)));
    this.hold(243, 'ArrowRight', !!steer && (sx > 0.5 || btn(RIGHT)));
    if (steer && !talk) {
      I.moveX = I.moveY = 0;
      if (steer === 'helm') { if (down(X)) I.tap('KeyZ'); if (down(B)) I.tap('KeyC'); if (down(RT)) I.tap('KeyF'); if (down(Y)) I.tap('KeyR'); }
      if (steer === 'cocky' && down(B)) I.tap('Escape');
      if (down(A) && steer !== 'cocky') { if (!btn(LB)) I.tap('Space'); else if (!(this.reach = popup())) I.tap('Enter'); }
      if (steer !== 'cocky') this.clickView(btn(R3), down(R3), dt, false);
      if (down(START)) I.tap('Escape');
      if (down(VIEW)) I.tap('KeyM');
      this.remember(pad);
      return;
    }
    // Building: the face buttons are the builder's keys
    if (this.host.building?.() && !talk) {
      if (down(A)) I.tap('KeyE');
      if (down(X)) I.tap('KeyX');
      if (down(Y)) I.tap('KeyR');
      // LB and RB: the thing before or after in what you've got to lay
      if (down(LB) || down(RB)) {
        const all = [...document.querySelectorAll<HTMLElement>('#hometray [data-it]')], on = all.findIndex((b) => b.classList.contains('on'));
        if (all.length) { const next = all[(on + (down(RB) ? 1 : on < 0 ? 0 : -1) + all.length) % all.length]; next.click(); document.querySelector('#hometray .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      }
      if (down(B)) I.tap('Escape');
      if (down(START)) I.tap('Escape');
      this.remember(pad);
      return;
    }
    // On the court (game/Hoops.ts): A throws, or jumps; X passes, or takes it; B steps round them, or doesn't bother going round
    if (court && !talk) {
      this.hold(LT, 'KeyV', false); this.hold(A + 200, 'KeyE', false); if (down(A)) I.tap('Space'); this.hold(A + 100, 'Space', court === 'play' && btn(A));
      if (court === 'play') { if (down(X) || down(RB)) I.tap('KeyE'); if (down(B) || down(Y)) I.tap('KeyQ'); } else { if (down(B)) I.tap('Escape'); if (down(UP)) I.tap('ArrowUp'); if (down(DOWN)) I.tap('ArrowDown'); if (down(LEFT)) I.tap('ArrowLeft'); if (down(RIGHT)) I.tap('ArrowRight'); }
      if (down(START)) I.tap('Escape'); this.remember(pad); return;
    }
    // In a conversation: up and down the answers (the stick repeats while held), A takes the one picked out
    if (talk) {
      I.moveX = I.moveY = 0;
      const sy = ax(1), dir = down(UP) ? -1 : down(DOWN) ? 1 : Math.abs(sy) > 0.6 ? Math.sign(sy) : 0;
      if (!dir) this.dlgRepeat = -1;
      else if (this.dlgRepeat < 0 || down(UP) || down(DOWN)) { I.tap(dir < 0 ? 'ArrowUp' : 'ArrowDown'); this.dlgRepeat = 0.4; } // (a press: one step, then a pause)
      else if ((this.dlgRepeat -= dt) <= 0) { I.tap(dir < 0 ? 'ArrowUp' : 'ArrowDown'); this.dlgRepeat = 0.18; } // (held: on down the list)
      if (down(A)) I.tap('Enter');
      if (down(X)) I.tap('Digit2');
      if (down(Y)) I.tap('Digit3');
      if (down(B)) I.tap('Escape');
      this.remember(pad);
      return;
    }

    const lb = btn(LB);
    // Attack, block, dodge
    if (down(RT)) { if (lb) I.tap('KeyN'); else if (this.host.snowballs?.()) press('KeyE'); else I.tap('Digit1'); }
    const swim = !!this.host.swimming?.() || !!this.host.flying?.();
    if (lb && down(LT) && !swim && this.host.openWheel?.()) { this.letGo(); this.remember(pad); return; }
    this.hold(LT, 'KeyV', btn(LT) && !swim);
    this.hold(LT + 100, 'KeyC', btn(LT) && swim); // (in the water, LT dives)
    if (down(A) && lb) { this.reach = popup(); if (!this.reach && !this.host.meet?.()) I.tap('Enter'); } // (what's been asked of you, the player in front of you, or the chat)
    else if (down(A)) { if (btn(LT)) I.tap('KeyQ'); else if (this.host.canInteract()) I.tap('KeyE'); else { I.tap('Space'); this.hold(A + 100, 'Space', true); } }
    if (!btn(A)) this.hold(A + 100, 'Space', false);
    this.hold(A + 200, 'KeyE', btn(A) && !btn(LT) && !lb); // (held: a fish on the line reels in while A is down)
    // The bar
    if (down(X)) I.tap(lb ? 'Digit6' : 'Digit2');
    if (down(Y)) I.tap(lb ? 'Digit7' : 'Digit3');
    if (down(B)) I.tap(lb ? 'Digit8' : 'Digit4');
    if (down(RB)) I.tap(lb ? 'Digit9' : 'Digit5'); // (LB+RB: the interrupt)
    // The D-pad, the target, the menus
    if (down(UP)) I.tap(lb ? 'KeyK' : 'KeyF');
    if (down(DOWN)) I.tap(lb ? 'KeyP' : 'KeyG');
    if (down(LEFT)) I.tap(lb ? 'KeyU' : 'KeyL');
    if (down(RIGHT)) I.tap(lb ? 'KeyO' : 'KeyH');
    if (down(L3) && lb) I.tap('KeyT');
    // R3: clicked, into first person or out of it (owner 2026-12-18: "controller button for pov"; held was too hidden);
    // held a third of a second, the next target; with LB, sneak
    if (down(R3) && lb) I.tap('ControlLeft');
    else this.clickView(btn(R3), down(R3) && !inOut, dt, true);
    if (down(START)) I.tap(lb ? 'KeyI' : 'Escape');
    if (down(VIEW)) I.tap(lb ? 'KeyJ' : 'KeyM');
    this.remember(pad);
  }

  /** What's over the play screen and has the pad to itself, if anything; a question that's been asked waits for LB + A, unless a window's open already. */
  private overlay(ui: boolean): HTMLElement | null {
    if (this.reach && !shown(this.reach)) this.reach = null;
    const ask = document.querySelector<HTMLElement>('#askbox.show');
    if (ui && ask) return ask;
    if (this.reach) return this.reach;
    for (const e of document.querySelectorAll<HTMLElement>(OVER)) if (shown(e)) return e;
    return null;
  }
  /** Let go of everything held for the play screen. */
  private letGo(): void { for (const [id, code] of this.holding) { this.input.hold(code, false); this.holding.delete(id); } }

  private hold(id: number, code: string, on: boolean): void {
    const had = this.holding.has(id);
    if (on && !had) { this.input.hold(code, true); this.holding.set(id, code); }
    else if (!on && had) { this.input.hold(this.holding.get(id)!, false); this.holding.delete(id); } // (whatever that one put down, not what it's asked about now)
  }

  private release(): void {
    this.letGo();
    this.menu.clear();
  }

  private remember(pad: globalThis.Gamepad): void { this.prev = pad.buttons.map((b) => b.pressed || b.value > 0.5); }

}
