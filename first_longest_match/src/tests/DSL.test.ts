import { processDSL } from "../logik/dsl/DSL";
import type { StateId, DfaDefinition } from "../dfa/dfaTypes.ts";

//test processEAEF fehlt

describe("testing processDSL", () => {
    //test case 1:

    //Automat der 0^n1^m erkennt
    const firstAutomatonInput : string = ".s0 -0> s0 -1> (s1) -1> s1 -0> s2 -0> -1> s2;";
    //Automat der a*b* erkennt
    const secondAutomatonInput : string = ".s0 -a> -b> (s0);";
    //Automat der A + B erkennt
    const thirdAutomatonInput : string = ".z0 -A> z1;z0 -B> (z1);z1 -A> -B> z2; z2 -A> -B> z2;";

    const firstAutomaton : DfaDefinition = processDSL(firstAutomatonInput);
    const secondAutomaton : DfaDefinition = processDSL(secondAutomatonInput);
    const thirdAutomaton : DfaDefinition = processDSL(thirdAutomatonInput);

    test("automaton states are correctly converted", () => {
        const firstAutomatonStates : Set<string> = new Set(firstAutomaton.states);
        const secondAutomatonStates : Set<string> = new Set(secondAutomaton.states);
        const thirdAutomatonStates : Set<string> = new Set(thirdAutomaton.states);

        const correctFirstAutomatonStates : Set<string> = new Set(["s0", "s1", "s2"]);
        const correctSecondAutomatonStates : Set<string> = new Set(["s0"]);
        const correctThirdAutomatonStates : Set<string> = new Set(["z0", "z1", "z2"]);

        expect(firstAutomatonStates).toEqual(correctFirstAutomatonStates);
        expect(secondAutomatonStates).toEqual(correctSecondAutomatonStates);
        expect(thirdAutomatonStates).toEqual(correctThirdAutomatonStates);
    })

    test("automaton alphabet is correctly correctly converted", () => {
        const firstAutomatonAlphabet : Set<string> = new Set(firstAutomaton.alphabet);
        const secondAutomatonAlphabet : Set<string> = new Set(secondAutomaton.alphabet);
        const thirdAutomatonAlphabet : Set<string> = new Set(thirdAutomaton.alphabet);

        const correctFirstAutomatonAlphabet : Set<string> = new Set(["0", "1"]);
        const correctSecondAutomatonAlphabet : Set<string> = new Set(["a", "b"]);
        const correctThirdAutomatonAlphabet : Set<string> = new Set(["A", "B"]);

        expect(firstAutomatonAlphabet).toEqual(correctFirstAutomatonAlphabet);
        expect(secondAutomatonAlphabet).toEqual(correctSecondAutomatonAlphabet);
        expect(thirdAutomatonAlphabet).toEqual(correctThirdAutomatonAlphabet);
    })

    test("transitions are correctly converted", () => {
        const firstAutomatonTransitions : Record<StateId, Record<string, StateId>> = firstAutomaton.transitions;
        const secondAutomatonTransitions : Record<StateId, Record<string, StateId>> = secondAutomaton.transitions;
        const thirdAutomatonTransitions : Record<StateId, Record<string, StateId>> = thirdAutomaton.transitions;

        expect(firstAutomatonTransitions["s0"]["0"]).toEqual("s0");
        expect(firstAutomatonTransitions["s0"]["1"]).toEqual("s1");
        expect(firstAutomatonTransitions["s1"]["0"]).toEqual("s2");
        expect(firstAutomatonTransitions["s1"]["1"]).toEqual("s1");
        expect(firstAutomatonTransitions["s2"]["0"]).toEqual("s2");
        expect(firstAutomatonTransitions["s2"]["1"]).toEqual("s2");

        expect(secondAutomatonTransitions["s0"]["a"]).toEqual("s0");
        expect(secondAutomatonTransitions["s0"]["b"]).toEqual("s0");

        expect(thirdAutomatonTransitions["z0"]["A"]).toEqual("z1");
        expect(thirdAutomatonTransitions["z0"]["B"]).toEqual("z1");
        expect(thirdAutomatonTransitions["z1"]["A"]).toEqual("z2");
        expect(thirdAutomatonTransitions["z1"]["B"]).toEqual("z2");
        expect(thirdAutomatonTransitions["z2"]["A"]).toEqual("z2");
        expect(thirdAutomatonTransitions["z2"]["B"]).toEqual("z2");

    })

    test("start states are correctly converted", () => {
        const firstAutomatonStartState : string = firstAutomaton.startState;
        const secondAutomatonStartState : string = secondAutomaton.startState;

        const correctFirstAutomatonStartState : string = "s0";
        const correctSecondAutomatonStartState : string = "s0";

        expect(firstAutomatonStartState).toBe(correctFirstAutomatonStartState);
        expect(secondAutomatonStartState).toBe(correctSecondAutomatonStartState);
    })

    test ("accepting states are correctly converted", () => {
        const firstAutomatonAcceptingStates : Set<string> = new Set(firstAutomaton.acceptingStates);
        const secondAutomatonAcceptingStates : Set<string> = new Set(secondAutomaton.acceptingStates);
        const thirdAutomatonAcceptingStates : Set<string> = new Set(thirdAutomaton.acceptingStates);

        const correctFirstAutomatonAcceptingStates : Set<string> = new Set(["s1"]);
        const correctSecondAutomatonAcceptingStates : Set<string> = new Set(["s0"]);
        const correctThirdAutomatonAcceptingStates : Set<string> = new Set(["z1"]);

        expect(firstAutomatonAcceptingStates).toEqual(correctFirstAutomatonAcceptingStates);
        expect(secondAutomatonAcceptingStates).toEqual(correctSecondAutomatonAcceptingStates);
        expect(thirdAutomatonAcceptingStates).toEqual(correctThirdAutomatonAcceptingStates);
    })


})

