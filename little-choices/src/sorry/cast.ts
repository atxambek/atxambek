import type {StickFigureProps} from '../characters/StickFigure';

/**
 * SORRY — the cast. A character's design never changes between shots:
 * Ben = beard + glasses (blue), Leo = curls + green headphones (green),
 * Mom = short curls + pearl necklace, Max = blue cap, Theo = tuft (smaller).
 */
export const BLUE = '#4f9ff0'; // Ben's colour: his paddle since childhood, his car, Max's cap
export const GREEN = '#5fd27c'; // Leo's colour: his paddle since childhood, his headphones

type Look = Partial<StickFigureProps>;

export const BEN: Look = {beard: true, glasses: true};
export const LEO: Look = {hair: 'curls', headphones: GREEN};
export const MOM: Look = {build: 'elder', hair: 'perm', necklace: true};
export const MAX: Look = {build: 'kid', boy: true, cap: BLUE};
export const THEO: Look = {build: 'kid', boy: true, hair: 'tuft'};
/** Theo is three years younger than Max: draw him at this fraction of Max's scale. */
export const THEO_SCALE = 0.86;
/** Flashbacks only. */
export const LITTLE_BEN: Look = {build: 'kid', boy: true};
export const LITTLE_LEO: Look = {build: 'kid', boy: true, hair: 'curls'};
