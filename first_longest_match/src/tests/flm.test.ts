// flm.test.ts
import { runFlmAnalysis } from '../dfa/flm';
import type { DfaDefinition } from '../dfa/dfaTypes';

type StateId = number;
type TokenId = string;

/**
 * Hilfsfunktion: baut ein minimales DfaDefinition-Objekt.
 * Wir stellen nur die in flm.ts verwendeten Felder bereit.
 */
function makeDfa(def: {
    states: StateId[];
    alphabet: string[];
    transitions: Record<number, Record<string, number | undefined>>;
    acceptingStates: number[];
    finalTokens?: Record<number, { tokenId: TokenId; priority?: number }>;
    startState?: number;
}): DfaDefinition {
    return {
        states: def.states,
        alphabet: def.alphabet,
        transitions: def.transitions,
        acceptingStates: def.acceptingStates,
        finalTokens: def.finalTokens ?? {},
        startState: def.startState ?? 0,
    } as unknown as DfaDefinition;
}

describe('runFlmAnalysis (FLM) - grundsätzliche Fälle', () => {
    test('leere Eingabe -> Fehler', () => {
        const dfa = makeDfa({
            states: [0],
            alphabet: ['a'],
            transitions: { 0: { a: 0 } },
            acceptingStates: [],
        });
        const res = runFlmAnalysis(dfa, '');
        expect(res.success).toBe(false);
        expect(res.errorMessage).toBe('Input word must be non-empty (Σ+).');
        expect(res.triples).toHaveLength(0);
        expect(res.tokens).toHaveLength(0);
    });

    test('einfaches Token: "a" -> Token A', () => {
        // Akzeptiert genau 'a' als Token 'A'
        const dfa = makeDfa({
            states: [0, 1, 2], // 2 = dead
            alphabet: ['a', 'b'],
            transitions: {
                0: { a: 1, b: 2 },
                1: { a: 2, b: 2 },
                2: { a: 2, b: 2 },
            },
            acceptingStates: [1],
            finalTokens: { 1: { tokenId: 'A', priority: 1 } },
            startState: 0,
        });

        const res = runFlmAnalysis(dfa, 'a');
        expect(res.success).toBe(true);
        expect(res.tokens).toEqual([{ lexeme: 'a', tokenId: 'A' }]);
        // sicherstellen, dass wenigstens ein EOI-Output-Tripel geloggt wurde
        expect(res.triples.some(t => t.ruleId.startsWith('eoi'))).toBe(true);
    });

    test('Longest match: "ab" bevorzugt Token "AB" gegenüber "A"', () => {
        // DFA:
        // 0 --a--> 1 (final A)
        // 1 --b--> 2 (final AB)
        // sonst -> dead 3
        const dfa = makeDfa({
            states: [0, 1, 2, 3],
            alphabet: ['a', 'b'],
            transitions: {
                0: { a: 1, b: 3 },
                1: { a: 3, b: 2 },
                2: { a: 3, b: 3 },
                3: { a: 3, b: 3 },
            },
            acceptingStates: [1, 2],
            finalTokens: {
                1: { tokenId: 'A', priority: 1 },
                2: { tokenId: 'AB', priority: 1 },
            },
            startState: 0,
        });

        // gesamtes Wort "ab" => längstes: "ab" -> AB
        const res1 = runFlmAnalysis(dfa, 'ab');
        expect(res1.success).toBe(true);
        expect(res1.tokens).toEqual([{ lexeme: 'ab', tokenId: 'AB' }]);

        // Wort "aba" -> sollte zu [AB, A] werden (AB aus "ab", dann "a")
        const res2 = runFlmAnalysis(dfa, 'aba');
        expect(res2.success).toBe(true);
        expect(res2.tokens).toEqual([{ lexeme: 'ab', tokenId: 'AB' }, { lexeme: 'a', tokenId: 'A' }]);
    });

    test('lexerr: nicht-produktiver Nachfolger -> kein FLM', () => {
        // DFA, alphabet {a,b}
        // 0 --b--> dead 2 (dead ist nicht produktiv und nicht final)
        // 0 --a--> 1 (final)
        // wenn Eingabe "b" -> beim ersten Schritt q becomes dead (nicht produktiv und nicht final) -> lexerr
        const dfa = makeDfa({
            states: [0, 1, 2],
            alphabet: ['a', 'b'],
            transitions: {
                0: { a: 1, b: 2 },
                1: { a: 2, b: 2 },
                2: { a: 2, b: 2 }, // dead loops
            },
            acceptingStates: [1],
            finalTokens: { 1: { tokenId: 'A', priority: 1 } },
            startState: 0,
        });

        const res = runFlmAnalysis(dfa, 'b');
        expect(res.success).toBe(false);
        expect(res.errorMessage).toBe('No longest-match decomposition (lexerr).');
        // prüfen, dass der letzte Tripel den lexerr-ruleId enthält
        expect(res.triples.some(t => t.outputSymbol === 'lexerr' || t.ruleId.includes('nonproductive'))).toBe(true);
    });

    test('runtime missing transition -> fehlende Transition meldet Laufzeitfehler', () => {
        // DFA mit Alphabet ['a'] aber Eingabe enthält 'b' -> transitions für 'b' fehlen -> runtime error
        const dfa = makeDfa({
            states: [0],
            alphabet: ['a'],
            transitions: {
                0: { a: 0 }, // keine Übergangsdaten für 'b' (nicht in Alphabet)
            },
            acceptingStates: [],
            finalTokens: {},
            startState: 0,
        });

        const res = runFlmAnalysis(dfa, 'b');
        expect(res.success).toBe(false);
        // flm.ts gibt als finalize message 'Missing transition at runtime'
        expect(res.errorMessage).toBe('Missing transition at runtime');
        // prüfen, dass das Protokoll einen runtime-missing-transition-Eintrag hat
        expect(res.triples.some(t => t.ruleId === 'runtime-missing-transition')).toBe(true);
    });

    test('finaler Zustand ohne Tokenzuordnung -> Inkonsistenzfehler', () => {
        // Akzeptierender Zustand 1, aber finalTokens[1] fehlt -> sollte finalize(false, 'Final state has no token mapping.')
        const dfa = makeDfa({
            states: [0, 1],
            alphabet: ['a'],
            transitions: {
                0: { a: 1 },
                1: { a: 1 },
            },
            acceptingStates: [1],
            finalTokens: {}, // keine Zuordnung
            startState: 0,
        });

        const res = runFlmAnalysis(dfa, 'a');
        expect(res.success).toBe(false);
        expect(res.errorMessage).toBe('Final state has no token mapping.');
    });
});

