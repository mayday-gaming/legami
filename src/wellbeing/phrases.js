import {deck} from '../core/store.js';
import {PHRASES} from '../data/content.js';
/** Next calming phrase, never repeated until all have been shown. */
export const phrase=()=>deck('deck',PHRASES);
