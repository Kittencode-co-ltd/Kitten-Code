// What a live demo (./engines/<slug>.tsx) and the page around it (DemoApp.tsx) share.
import type { ReactNode } from 'react';
import type { baht, esc, FakeQR, num } from './kit';

/** what the page around a demo keeps in every demo's state: the missions already done (m1–m4) */
export type DemoBase = { _done?: Record<string, number> };

export type Vars = Record<string, string | number | null | undefined>;

/** S is the demo's own state, saved to localStorage as JSON and read back in the same shape */
export interface DemoCtx<S = object> {
  S: S & DemoBase;
  reduce: boolean;
  esc: typeof esc;
  baht: typeof baht;
  num: typeof num;
  FakeQR: typeof FakeQR;
  readonly root: HTMLElement | null;
  readonly phone: HTMLElement | null;
  readonly console: HTMLElement | null;
  now(): number;
  /** demo text by its short key (demo.<key>.<k>), or any key written as '@full.key' */
  t(key: string, vars?: Vars): string;
  tx(key: string, vars?: Vars): string;
  save(): void;
  /** ' is-fresh' the first time an id is drawn, '' after that */
  fresh(id: string | number): string;
  resetSeen(): void;
  bump(sel: string): void;
  tick(n: number | string): void;
  toast(text: string, icon?: string): void;
  nudge(to: string): void;
  after(fn: () => void): void;
  out: { phone?: ReactNode; console?: ReactNode };
  render(): void;
}

/** what an action receives: a button's data-v text (null when it has none), a select's value,
 *  or a form's FormData (data-act-submit). Each action names the one it gets. */
export type ActValue = string | null | FormData;
/** a [data-act] button, select or form; false means nothing changed, so nothing is drawn again.
 *  el is the clicked button, or the input / select / form that changed (inputs carry value and checked).
 *  Written as a method so an action may declare the narrower value it is wired to (v: string, fd: FormData). */
export type DemoAction<S = object> = {
  act(c: DemoCtx<S>, v: ActValue, el: HTMLInputElement): boolean | void | Promise<unknown>;
}['act'];

/** a mission's hint: the selectors to point at, fixed or worked out from the state */
export type DemoHint<S = object> = string[] | { hint(c: DemoCtx<S>): string[] }['hint'];

export interface DemoEngine<S = object> {
  key: string;
  version?: number;
  seed(c: DemoCtx<S>): S;
  render(c: DemoCtx<S>): void;
  actions: Record<string, DemoAction<S>>;
  hints?: Record<string | number, DemoHint<S>>;
  every?(c: DemoCtx<S>): void;
  everyMs?: number;
  start?(c: DemoCtx<S>): (() => void) | void | null;
  stop?(c: DemoCtx<S>): void;
  onInput?(c: DemoCtx<S>, el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): void;
  onReset?(c: DemoCtx<S>): void;
}

/** a phone notification a demo shows: a text key and its {vars} */
export type Notif = { k: string; v?: Vars };
