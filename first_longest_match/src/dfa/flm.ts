import type {
    AnalysisTriple,
    DfaDefinition,
    FlmAnalysisResult,
    StateId,
    TokenId,
    TokenInstance,
} from './dfaTypes';

function computeProductiveStates(dfa: DfaDefinition): Set<StateId> {
    const productive = new Set<StateId>();
    const reverse: Record<StateId, StateId[]> = {};

    for (const from of dfa.states) {
        for (const sym of dfa.alphabet) {
            const to = dfa.transitions[from][sym];
            if (!reverse[to]) reverse[to] = [];
            reverse[to].push(from);
        }
    }

    const queue: StateId[] = [];
    for (const f of dfa.acceptingStates) {
        productive.add(f);
        queue.push(f);
    }

    while (queue.length > 0) {
        const q = queue.shift()!;
        const preds = reverse[q] || [];
        for (const p of preds) {
            if (!productive.has(p)) {
                productive.add(p);
                queue.push(p);
            }
        }
    }

    return productive;
}

function isFinal(dfa: DfaDefinition, state: StateId): boolean {
    return dfa.acceptingStates.includes(state);
}

function getFinalToken(
    dfa: DfaDefinition,
    state: StateId
): { tokenId: TokenId; priority: number } | null {
    const info = dfa.finalTokens[state];
    return info ?? null;
}

interface FlmInternalStep {
    mode: 'N' | TokenId;
    state: StateId;
    inputPos: number;
    inputSymbol: string | null;
    outputSymbol: TokenId | 'lexerr' | null;
    ruleId: string;
    description: string;
}

export function runFlmAnalysis(dfa: DfaDefinition, input: string): FlmAnalysisResult {
    if (!input || input.length === 0) {
        return {
            triples: [],
            tokens: [],
            success: false,
            errorMessage: 'Input word must be non-empty (Σ+).',
        };
    }

    const productive = computeProductiveStates(dfa);
    const steps: FlmInternalStep[] = [];
    const tokens: TokenInstance[] = [];

    let mode: 'N' | TokenId = 'N';
    let q: StateId = dfa.startState;
    let startIndex = 0;
    let i = 0;

    let candidateToken: { tokenId: TokenId; endIndex: number } | null = null;

    function pushStep(
        ruleId: string,
        description: string,
        inputPos: number,
        inputSymbol: string | null,
        outputSymbol: TokenId | 'lexerr' | null,
    ) {
        steps.push({
            mode,
            state: q,
            inputPos,
            inputSymbol,
            outputSymbol,
            ruleId,
            description,
        });
    }

    while (true) {
        if (i < input.length) {
            const a = input[i];
            const next = dfa.transitions[q]?.[a];

            if (!next) {
                pushStep(
                    'runtime-missing-transition',
                    'No transition for current symbol; lexical error.',
                    i,
                    a,
                    'lexerr',
                );
                return finalize(false, 'Missing transition at runtime');
            }

            q = next;

            const qPrimeProductive = productive.has(q);
            const finalInfo = getFinalToken(dfa, q);
            const qPrimeFinal = finalInfo !== null;

            if (mode === 'N') {
                if (qPrimeProductive && !qPrimeFinal) {
                    pushStep(
                        'normal-productive-nonfinal',
                        'Normal mode: successor productive but not final.',
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                } else if (qPrimeFinal) {
                    mode = finalInfo!.tokenId;
                    candidateToken = { tokenId: finalInfo!.tokenId, endIndex: i + 1 };
                    pushStep(
                        'normal-enter-lookahead',
                        `Normal mode: reached final state, candidate token ${finalInfo!.tokenId}.`,
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                } else {
                    pushStep(
                        'normal-nonproductive',
                        'Normal mode: no future final state reachable; lexical error.',
                        i,
                        a,
                        'lexerr',
                    );
                    return finalize(false, 'No longest-match decomposition (lexerr).');
                }
            } else {
                if (qPrimeProductive && !qPrimeFinal) {
                    pushStep(
                        'lookahead-productive-nonfinal',
                        'Lookahead mode: successor productive but not final.',
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                } else if (qPrimeFinal) {
                    const newInfo = finalInfo!;
                    candidateToken = { tokenId: newInfo.tokenId, endIndex: i + 1 };
                    mode = newInfo.tokenId;
                    pushStep(
                        'lookahead-update-candidate',
                        `Lookahead mode: reached new final state, candidate token ${newInfo.tokenId}.`,
                        i,
                        a,
                        null,
                    );
                    i++;
                    continue;
                } else {
                    if (!candidateToken) {
                        pushStep(
                            'lookahead-no-candidate',
                            'Lookahead mode: lost productivity without candidate; lexical error.',
                            i,
                            a,
                            'lexerr',
                        );
                        return finalize(false, 'No candidate token during lookahead (lexerr).');
                    }

                    const lexeme = input.slice(startIndex, candidateToken.endIndex);
                    tokens.push({
                        lexeme,
                        tokenId: candidateToken.tokenId,
                    });

                    pushStep(
                        'lookahead-backtrack-output',
                        `Backtrack: output token ${candidateToken.tokenId} and reset to start.`,
                        candidateToken.endIndex,
                        null,
                        candidateToken.tokenId,
                    );

                    startIndex = candidateToken.endIndex;
                    i = startIndex;
                    q = dfa.startState;
                    mode = 'N';
                    candidateToken = null;

                    if (startIndex >= input.length) {
                        return finalize(true);
                    }
                    continue;
                }
            }
        } else {
            if (mode !== 'N' && candidateToken) {
                const lexeme = input.slice(startIndex, candidateToken.endIndex);
                tokens.push({
                    lexeme,
                    tokenId: candidateToken.tokenId,
                });

                pushStep(
                    'eoi-output-candidate',
                    `End of input: output candidate token ${candidateToken.tokenId}.`,
                    candidateToken.endIndex,
                    null,
                    candidateToken.tokenId,
                );

                startIndex = candidateToken.endIndex;
                mode = 'N';
                q = dfa.startState;
                if (startIndex === input.length) {
                    return finalize(true);
                }
                i = startIndex;
                continue;
            } else if (isFinal(dfa, q)) {
                const info = getFinalToken(dfa, q);
                if (!info) {
                    return finalize(false, 'Final state has no token mapping.');
                }
                const lexeme = input.slice(startIndex, i);
                tokens.push({
                    lexeme,
                    tokenId: info.tokenId,
                });

                pushStep(
                    'eoi-output-final',
                    `End of input: final state -> output token ${info.tokenId}.`,
                    i,
                    null,
                    info.tokenId,
                );

                return finalize(true);
            } else {
                pushStep(
                    'eoi-no-final',
                    'End of input: no final state and no candidate; lexical error.',
                    i,
                    null,
                    'lexerr',
                );
                return finalize(false, 'No FLM analysis exists for input (lexerr).');
            }
        }
    }

    function finalize(success: boolean, errorMessage?: string): FlmAnalysisResult {
        const triples: AnalysisTriple[] = steps.map((s, idx) => ({
            stepIndex: idx,
            state: s.state,
            inputSymbol: s.inputSymbol,
            outputSymbol: s.outputSymbol,
            ruleId: s.ruleId,
            description: s.description,
            mode: s.mode,
            inputPosition: s.inputPos,
        }));

        return {
            triples,
            tokens,
            success,
            errorMessage,
        };
    }
}
