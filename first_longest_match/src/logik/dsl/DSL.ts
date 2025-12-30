//imports build method from automata-golf
import { build } from "fsm";
import type { DfaDefinition, StateId, TokenId } from "../../dfa/dfaTypes.ts";
import type { dslElement } from "../../structure/ControlBar.ts";

/**
 * Method processes the whole eAEF input and gives back a correct DFA representation.
 * @param input dslElement
 */
export function processEAEF(input : dslElement): DfaDefinition {
    const inputDSLArr : string[] = input.dslSyntax;
    let dfa : DfaDefinition;
    let dslString : string = "";

    for (const s of inputDSLArr) {
        dslString = dslString + s;
    }

    dfa = processDSL(dslString); //ESLint spinnt hier

    const finalsArr : string[][] = input.finals;
    const regexes : string[] = Array.from(new Set(finalsArr.map(x => x[2]))); //angenommen erhält interne ordnung
    const finalTokens : Record<StateId, { tokenId: TokenId; priority: number }> = {};

    for (const finalInput of finalsArr) { //priorität ist höher, je höher der final eintrag ist.
        for (let i = 0; i < regexes.length; i++) { //erstes vorkommen eines regexes gibt ordnung an
            if (finalInput[2] === regexes[i]) {
                const state : string = finalInput[0];
                //bemerke, 2ter eintrag wird für TokenId verwendet von einer FINAL zeile
                finalTokens[state] = {tokenId : finalInput[1] as TokenId, priority : i + 1};
                break;
            }
        }
    }

    dfa.finalTokens = finalTokens;

    return dfa;
}

/**
 * Method process the automata-golf syntax in the eAEF and converts it into internal DFA representation
 * without the processed final Tokens.
 * NOTE: Processes not only DFA correct input, but also stack automata as defined in
 * automata-golf.
 * @param input automata-golf correct syntax string
 */
export function processDSL(input : string) : DfaDefinition {
    const { machine } = build(input);
    const allStates : Set<StateId> = new Set;
    const allLetters : Set<string> = new Set;

    const startingState : StateId = machine.state;
    allStates.add(startingState);

    const acceptors: StateId[] = [];
    for (const state of machine.acceptStates) {
        allStates.add(state);
        acceptors.push(state);
    }
    const dfaTransitions: Record<StateId, Record<string, StateId>> = {};
    const golfTransitions = Object.entries(machine.transitions);
    //golf transitions hat objekte dieser art: [ state, [ fn, filter ] ]
    //und fn ==  {..., src: "...", } mit src der relevante string für nextState
        for (const entry of golfTransitions) {
            if (Array.isArray(entry[1])) {

                allStates.add(entry[0]);
                const stateTransitions : Record<string, StateId> = {};

                for (const transition of entry[1]) {
                    //später string mit StateId ersetzen
                    const unprocessedNextState : string = transition.fn.src;
                    const processedNextState = unprocessedNextState.match("this.state = '(.*?)';");
                    if (processedNextState === null) {
                        throw new Error("a transition state was not found at " + entry[0]);
                    }
                    const filter = transition.filter;
                    allStates.add(processedNextState[1]);
                    allLetters.add(filter.input);

                    stateTransitions[filter.input] = processedNextState[1];
                }

                dfaTransitions[entry[0]] = stateTransitions;
            }
        }
    //automaton später mit interface DfaDefinition deklarieren
    const automaton : DfaDefinition = {
        states : Array.from(allStates),
        alphabet : Array.from(allLetters),
        transitions : dfaTransitions,
        startState : startingState,
        acceptingStates : acceptors,
        finalTokens : {}, //später bei übersetzung noch beachten
        golfAutomataMachine : machine
    }

    return automaton;
}


/*
const testObject = processInput(".s0 -f> s1;s0 <f- (s1);s0 -a> s2;s2 -b> s1;");

console.log(testObject);
*/

//Vorübergehender Debug Code
/* 
const { machine } = build(".s0 -f> s1;s0 <f- (s1);s0 -a> s2;s2 -b> s1;");

console.log(machine);
console.log(machine.transitions);

for (const entry of Object.entries(machine.transitions)) {
    let i = entry[0];
    let transition = [];
    console.log(entry[1]);
    if (Array.isArray(entry[1])) {
        for (const nextState of entry[1]) {
            console.log(nextState);
        }
    }
}*/
