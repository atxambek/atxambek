import React from 'react';
import {Shot, shotFrames} from '../timeline';
import {toFrames} from '../time';
import {NarrationCard, QuoteCard, TitleCard} from '../ui/Cards';
import {SorryA2Split, SorryS05} from './frames';
import {SorryS01, SorryS02, SorryS03, SorryS04, SorryS06} from './act1';
import {SorryFeb7, SorryNov21, SorryNYEFull, SorryOct31} from './act2';
import {SorryS07, SorryS08Full, SorryS09, SorryS10, SorryS11} from './act3';
import {SorryS12, SorryS13Full, SorryS14, SorryS15, SorryS16, SorryS17Full, SorryS18} from './act45';

/**
 * SORRY — single source of truth for the edit (seconds per shot). Same rules as SCROLL's and LATER's timelines.
 * Day counts on screen: the fight is Sat, Oct 17, 2026; SILENCE reads 3 / 14 / 35 / 75 / 113 / 119 / 126 / 127 → 0 days.
 * 16:9 long-form only (no vertical cut for this episode).
 */
const h = React.createElement;

export const SORRY_TIMELINE: Shot[] = [
  // OPENING
  {id: 'C0', act: 'Opening', s: 7, render: (d) => h(NarrationCard, {dur: d, lines: ['Pride always says:', '“Let him go first.”'], gap: 40})},

  // ACT 1 — The fight (Sat, Oct 17, 2026)
  {id: 'S1', act: 'Act 1', s: 10, fadeIn: true, render: (d) => h(SorryS01, {dur: d})},
  {id: 'S2', act: 'Act 1', s: 10, render: (d) => h(SorryS02, {dur: d})},
  {id: 'S3', act: 'Act 1', s: 9, render: (d) => h(SorryS03, {dur: d})},
  {id: 'S4', act: 'Act 1', s: 10, render: (d) => h(SorryS04, {dur: d})},
  {id: 'S5', act: 'Act 1', s: 12, render: () => h(SorryS05)},
  {id: 'S6', act: 'Act 1', s: 10, fadeOut: true, render: (d) => h(SorryS06, {dur: d})},

  // ACT 2 — The wall
  {id: 'A2-Oct20', act: 'Act 2', s: 9, fadeIn: true, render: () => h(SorryA2Split)},
  {id: 'A2-Oct31', act: 'Act 2', s: 11, render: (d) => h(SorryOct31, {dur: d})},
  {id: 'A2-Nov21', act: 'Act 2', s: 11, render: (d) => h(SorryNov21, {dur: d})},
  {id: 'A2-NYE', act: 'Act 2', s: 16, render: (d) => h(SorryNYEFull, {dur: d})},
  {id: 'A2-Feb7', act: 'Act 2', s: 10, fadeOut: true, render: (d) => h(SorryFeb7, {dur: d})},

  // ACT 3 — The mirror (Sat, Feb 13, 2027)
  {id: 'S7', act: 'Act 3', s: 11, fadeIn: true, render: (d) => h(SorryS07, {dur: d})},
  {id: 'S8', act: 'Act 3', s: 12, render: (d) => h(SorryS08Full, {dur: d})},
  {id: 'S9', act: 'Act 3', s: 6, render: (d) => h(SorryS09, {dur: d})},
  {id: 'S10', act: 'Act 3', s: 6, render: (d) => h(SorryS10, {dur: d})},
  {id: 'S11', act: 'Act 3', s: 7, fadeOut: true, render: (d) => h(SorryS11, {dur: d})},
  {id: 'Q1', act: 'Act 3', s: 8, render: (d) => h(QuoteCard, {dur: d, quote: ['“Before I built a wall I’d ask to know', 'What I was walling in or walling out.”'], author: 'Robert Frost'})},

  // ACT 4 — Going first (Sat, Feb 20 → Sun, Feb 21, 2027)
  {id: 'S12', act: 'Act 4', s: 14, fadeIn: true, render: (d) => h(SorryS12, {dur: d})},
  {id: 'S13', act: 'Act 4', s: 32, render: (d) => h(SorryS13Full, {dur: d})},
  {id: 'S14', act: 'Act 4', s: 12, render: (d) => h(SorryS14, {dur: d})},
  {id: 'S15', act: 'Act 4', s: 7, fadeOut: true, render: (d) => h(SorryS15, {dur: d})},
  {id: 'Q2', act: 'Act 4', s: 8, render: (d) => h(QuoteCard, {dur: d, quote: ['“To err is human;', 'to forgive, divine.”'], author: 'Alexander Pope'})},

  // ACT 5 — The payoff (Sun, May 9, 2027)
  {id: 'S16', act: 'Act 5', s: 10, fadeIn: true, render: (d) => h(SorryS16, {dur: d})},
  {id: 'S17', act: 'Act 5', s: 12, render: (d) => h(SorryS17Full, {dur: d})},
  {id: 'S18', act: 'Act 5', s: 8, fadeOut: true, render: (d) => h(SorryS18, {dur: d})},
  {id: 'C-END', act: 'Ending', s: 7, render: (d) => h(NarrationCard, {dur: d, lines: ['Somebody has to go first.', 'Let it be you.'], gap: 60})},
  {id: 'TITLE', act: 'Ending', s: 8, render: (d) => h(TitleCard, {dur: d, title: 'SORRY', tagline: 'Say it first.'})},
];

export const sorryTotal = (fps: number) => SORRY_TIMELINE.reduce((a, s) => a + toFrames(shotFrames(s), fps), 0);
