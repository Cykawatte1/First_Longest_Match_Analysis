/**
 * Parst die benutzerdefinierte DFA-Sprache (DSL) aus Textform.
 * Ergebnis: vollständig aufgebaute DFA-Definition + Fehlermeldungen.
 *
 * Die DSL erlaubt:
 * Alphabet: a,b,c,..
 * states: 1,2,3,..
 * start: 1
 * accepting: 2(S1:1),3(S2:2),..
 * transition: 1 a -> 2 ,..
 */

import type {DfaDefinition, StateId, TokenId, AnalysisTriple, TokenInstance} from './dfaTypes';

// Fehler während DSL-Parsing
export interface DslParseError {
    line: number;
    column: number;
    message: string;
}
// Rückgabeformat des Parsers
export interface ParsedDfa {
    dfa: DfaDefinition;
    errors: DslParseError[];
}

// Entfernt leere Zeilen und Kommentarzeillen
function preprocessLines(text: string): { line: string; lineNo: number }[] {
    return text
        .split(/\r?\n/)
        .map((raw, idx) => ({ line: raw.trim(), lineNo: idx + 1 }))
        .filter(({ line }) => line.length > 0 && !line.startsWith('#'));
}

// Hauptfunktion: Parsen der DSL -> Erzeugung des DFA
export function parseDslToDfa(input: string): ParsedDfa {
    const lines = preprocessLines(input);

    const states = new Set<StateId>();
    const alphabet = new Set<string>();
    let startState: StateId | null = null;
    const acceptingStates = new Set<StateId>();
    const finalTokens: DfaDefinition['finalTokens'] = {};
    const transitions: Record<StateId, Record<string, StateId>> = {};
    const errors: DslParseError[] = [];

    // Hilfsfunktion für Fehler
    function addError(lineNo: number, column: number, message: string) {
        errors.push({ line: lineNo, column, message });
    }

    // Zeilen sequenziell lesen
    for (const { line, lineNo } of lines) {

        // alphabet
        if (line.startsWith('alphabet:')) {
            const rest = line.substring('alphabet:'.length).trim();
            if (!rest) {
                addError(lineNo, 1, 'alphabet: requires a comma separated list');
                continue;
            }
            for (const sym of rest.split(',').map(s => s.trim())) {
                if (sym.length !== 1) {
                    addError(lineNo, line.indexOf(sym) + 1, `Invalid alphabet symbol '${sym}', must be single char`);
                } else {
                    alphabet.add(sym);
                }
            }

        // states
        } else if (line.startsWith('states:')) {
            const rest = line.substring('states:'.length).trim();
            for (const s of rest.split(',').map(s => s.trim())) {
                if (s.length === 0) continue;
                states.add(s);
                transitions[s] = transitions[s] || {};
            }

        // start
        } else if (line.startsWith('start:')) {
            const rest = line.substring('start:'.length).trim();
            if (!rest) {
                addError(lineNo, 1, 'start: requires a state id');
            } else {
                startState = rest;
                states.add(rest);
                transitions[rest] = transitions[rest] || {};
            }

        // accepting
        } else if (line.startsWith('accepting:')) {
            const rest = line.substring('accepting:'.length).trim();
            if (!rest) continue;
            const parts = rest.split(',').map(s => s.trim());
            for (const part of parts) {
                // Regex für: Zustand(TokenId:Priorität)
                const m = /^([A-Za-z0-9_]+)\((S[0-9]+):([0-9]+)\)$/.exec(part);
                if (!m) {
                    addError(lineNo, line.indexOf(part) + 1, 'accepting entry must be of form state(Si:priority)');
                    continue;
                }
                const [, state, tokenId, prioStr] = m;
                const priority = parseInt(prioStr, 10);
                states.add(state);
                transitions[state] = transitions[state] || {};
                acceptingStates.add(state);
                finalTokens[state] = { tokenId: tokenId as TokenId, priority };
            }

        // transition
        } else if (line.startsWith('transition ')) {
            const m = /^transition\s+(\S+)\s+(\S+)\s*->\s*(\S+)$/.exec(line);
            if (!m) {
                addError(lineNo, 1, 'Invalid transition syntax, expected: transition <from> <symbol> -> <to>');
                continue;
            }
            const [, from, sym, to] = m;
            states.add(from);
            states.add(to);
            transitions[from] = transitions[from] || {};
            if (sym.length !== 1) {
                addError(lineNo, line.indexOf(sym) + 1, 'Transition symbol must be single character');
            } else {
                alphabet.add(sym);
                if (transitions[from][sym]) {
                    addError(lineNo, line.indexOf(sym) + 1, `Duplicate transition for state '${from}' and symbol '${sym}'`);
                }
                transitions[from][sym] = to;
            }
        } else {
            addError(lineNo, 1, 'Unknown directive');
        }
    }

    // Fehler, falls start fehlt
    if (!startState) {
        addError(1, 1, 'No start state defined (start: <state>)');
    }

    // Alphabet-Komplettheit erzwingen
    const alphabetArr = Array.from(alphabet);
    for (const s of states) {
        transitions[s] = transitions[s] || {};
        for (const sym of alphabetArr) {
            if (!transitions[s][sym]) {
                errors.push({
                    line: 0,
                    column: 0,
                    message: `Missing transition from state '${s}' for symbol '${sym}' (alphabet completeness)`,
                });
            }
        }
    }

    // Finale DFA-Struktur bauen
    const dfa: DfaDefinition = {
        states: Array.from(states),
        alphabet: alphabetArr,
        transitions,
        startState: startState || Array.from(states)[0],
        acceptingStates: Array.from(acceptingStates),
        finalTokens,
    };

    return { dfa, errors };
}

// Export als JSON: Tripel + Tokens. NOTE: Das können wir wegmachen wenn wir keine JSON Exporte wollen
export function exportAnalysisAsJson(triples: AnalysisTriple[], tokens: TokenInstance[]): string {
    return JSON.stringify(
        {
            triples: triples.map(t => ({
                step: t.stepIndex,
                state: t.state,
                input: t.inputSymbol,
                output: t.outputSymbol,
                rule: t.ruleId,
            })),
            tokens,
        },
        null,
        2
    );
}

// Export Tokens in DSL-ähnlicher Darstellung
export function exportTokensAsDsl(tokens: TokenInstance[]): string {
    const lines: string[] = [];
    lines.push('tokens:');
    tokens.forEach((tok, idx) => {
        const attr =
            tok.attributes && Object.keys(tok.attributes).length
                ? ' ' +
                Object.entries(tok.attributes)
                    .map(([k, v]) => `${k}="${v}"`)
                    .join(' ')
                : '';
        lines.push(`  ${idx + 1}: "${tok.lexeme}" -> ${tok.tokenId}${attr}`);
    });
    return lines.join('\n');
}