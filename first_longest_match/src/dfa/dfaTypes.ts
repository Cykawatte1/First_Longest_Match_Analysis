export type StateId = string;
export type TokenId = string; // z.B. "S1", "S2", ...

export interface DfaDefinition {
    states: StateId[];
    alphabet: string[];
    transitions: Record<StateId, Record<string, StateId>>;
    startState: StateId;
    acceptingStates: StateId[];
    finalTokens: Record<StateId, { tokenId: TokenId; priority: number } | undefined>;
}

export interface TokenInstance {
    lexeme: string;
    tokenId: TokenId;
    attributes?: Record<string, string>;
}

export interface AnalysisTriple {
    stepIndex: number;
    state: StateId;
    inputSymbol: string | null;
    outputSymbol: TokenId | "lexerr" | null;
    ruleId: string;
    description: string;
    mode: "N" | TokenId;
    inputPosition: number;
}

export interface FlmAnalysisResult {
    triples: AnalysisTriple[];
    tokens: TokenInstance[];
    success: boolean;
    errorMessage?: string;
}
