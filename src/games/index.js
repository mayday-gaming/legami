// Registry: every game implements the same interface (Strategy). Adding a game = one file + one line here.
import legami from './legami.js';import lanterne from './lanterne.js';import sentieri from './sentieri.js';import ombre from './ombre.js';
import melodia from './melodia.js';import intruso from './intruso.js';import memoria from './memoria.js';import specchio from './specchio.js';
import bolle from './bolle.js';import vasetti from './vasetti.js';import labirinto from './labirinto.js';import tessere from './tessere.js';import conta from './conta.js';
export const GAMES=Object.fromEntries([legami,lanterne,sentieri,ombre,melodia,intruso,memoria,specchio,bolle,vasetti,labirinto,tessere,conta].map(g=>[g.id,g]));
