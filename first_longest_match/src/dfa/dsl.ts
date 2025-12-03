import type {DfaDefinition, StateId, TokenId, AnalysisTriple, TokenInstance} from './dfaTypes';

export interface DslParseError {
    line: number;
    column: number;
    message: string;
}
export interface ParsedDfa {
    dfa: DfaDefinition;
    errors: DslParseError[];
}

function preprocessLines(text: string): { line: string; lineNo: number }[] {
    return text
        .split(/\r?\n/)
        .map((raw, idx) => ({ line: raw.trim(), lineNo: idx + 1 }))
        .filter(({ line }) => line.length > 0 && !line.startsWith('#'));
}

export function parseDslToDfa(input: string): ParsedDfa {
    const lines = preprocessLines(input);

    const states = new Set<StateId>();
    const alphabet = new Set<string>();
    let startState: StateId | null = null;
    const acceptingStates = new Set<StateId>();
    const finalTokens: DfaDefinition['finalTokens'] = {};
    const transitions: Record<StateId, Record<string, StateId>> = {};
    const errors: DslParseError[] = [];

    function addError(lineNo: number, column: number, message: string) {
        errors.push({ line: lineNo, column, message });
    }

    for (const { line, lineNo } of lines) {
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
        } else if (line.startsWith('states:')) {
            const rest = line.substring('states:'.length).trim();
            for (const s of rest.split(',').map(s => s.trim())) {
                if (s.length === 0) continue;
                states.add(s);
                transitions[s] = transitions[s] || {};
            }
        } else if (line.startsWith('start:')) {
            const rest = line.substring('start:'.length).trim();
            if (!rest) {
                addError(lineNo, 1, 'start: requires a state id');
            } else {
                startState = rest;
                states.add(rest);
                transitions[rest] = transitions[rest] || {};
            }
        } else if (line.startsWith('accepting:')) {
            const rest = line.substring('accepting:'.length).trim();
            if (!rest) continue;
            const parts = rest.split(',').map(s => s.trim());
            for (const part of parts) {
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

    if (!startState) {
        addError(1, 1, 'No start state defined (start: <state>)');
    }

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