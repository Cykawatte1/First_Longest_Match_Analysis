//imports build method from automata-golf
import { build } from "fsm";

// Methode processInput verarbeitet einen gültigen DSL-String zu einem Format, dass dem Interface DfaDefinition genügt.
// Hinzu wird noch der dazugehörige automata-golf Automat im Objekt referenziert, was später nützlich wird, falls die
// die DSL Eingabe möglicherweise rekonstruiert werden muss.
export function processInput(input : string) {
    const { machine } = build(input);
    const allStates : Set<string> = new Set;
    const allLetters : Set<string> = new Set;

    const startingState : string = machine.state;
    allStates.add(startingState);

    const acceptors: string[] = [];
    for (const state of machine.acceptStates) {
        allStates.add(state);
        acceptors.push(state);
    }
    //src: "this.state = 's1';\nthis.input.shift();\n"
    const dfaTransitions: Record<string, Record<string, string>> = {};
    const golfTransitions = Object.entries(machine.transitions);
    //golf transitions hat objekte dieser art: [ state, [ fn, filter ] ], wobei filter = [ curState, input, ... ]
    //und fn {..., src: "...", } mit src der relevante string für nextState
        for (const entry of golfTransitions) {
            if (Array.isArray(entry[1])) {

                allStates.add(entry[0]);
                const stateTransitions : Record<string, string> = {};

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

                //push Record for dependent state (entry[0])
                dfaTransitions[entry[0]] = stateTransitions;
            }
        }
    //automaton später mit interface DfaDefinition deklarieren
    const automaton = {
        states : Array.from(allStates),
        alphabet : Array.from(allLetters),
        transitions : dfaTransitions,
        startState : startingState,
        acceptingStates : acceptors,
        finalTokens : [], //vorübergehend never array da noch nicht nötig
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
