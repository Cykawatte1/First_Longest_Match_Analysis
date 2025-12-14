import { processInput } from "../logik/dsl/DSL";

describe("testing DSL function", () => {
    //test case 1:

    //Automat der 0^n1^m erkennt
    const firstAutomatonInput : string = ".s0 -0> s0 -1> (s1) -1> s1 -0> s2 -0> -1> s2;";
    //Automat der a*b* erkennt
    const secondAutomatonInput : string = ".s0 -a> -b> (s0);";

    const firstAutomaton = processInput(firstAutomatonInput);
    const secondAutomaton = processInput(secondAutomatonInput);

    test("automaton states are correctly converted", () => {
        const firstAutomatonStates : Set<string> = new Set(firstAutomaton.states);
        const secondAutomatonStates : Set<string> = new Set(secondAutomaton.states);

        const correctFirstAutomatonStates : Set<string> = new Set(["s0", "s1", "s2"]);
        const correctSecondAutomatonStates : Set<string> = new Set(["s0"]);

        expect(firstAutomatonStates).toEqual(correctFirstAutomatonStates);
        expect(secondAutomatonStates).toEqual(correctSecondAutomatonStates);
    })

    test("automaton alphabet is correctly correctly converted", () => {
        const firstAutomatonAlphabet : Set<string> = new Set(firstAutomaton.alphabet);
        const secondAutomatonAlphabet : Set<string> = new Set(secondAutomaton.alphabet);

        const correctFirstAutomatonAlphabet : Set<string> = new Set(["0", "1"]);
        const correctSecondAutomatonAlphabet : Set<string> = new Set(["a", "b"]);

        expect(firstAutomatonAlphabet).toEqual(correctFirstAutomatonAlphabet);
        expect(secondAutomatonAlphabet).toEqual(correctSecondAutomatonAlphabet);
    })

    test("transitions are correctly converted", () => {
        const firstAutomatonTransitions : Record<string, Record<string, string>> = firstAutomaton.transitions;
        const secondAutomatonTransitions : Record<string, Record<string, string>> = secondAutomaton.transitions;

        /*const correctFirstAutomatonTransitions : Record<string, Record<string, string>> = {};
        const correctSecondAutomatonTransitions : Record<string, Record<string, string>> = {};

        correctFirstAutomatonTransitions["s0"] = {
            "0" : "s0",
            "1" : "s1"
        }
        correctFirstAutomatonTransitions["s1"] = {
            "0" : "s0",
            "1" : "s1"
        }

        correctSecondAutomatonTransitions["s0"] = {
            "a" : "s0",
            "b" : "s0"
        }*/

        expect(firstAutomatonTransitions["s0"]["0"]).toEqual("s0");
        expect(firstAutomatonTransitions["s0"]["1"]).toEqual("s1");
        expect(firstAutomatonTransitions["s1"]["0"]).toEqual("s2");
        expect(firstAutomatonTransitions["s1"]["1"]).toEqual("s1");
        expect(firstAutomatonTransitions["s2"]["0"]).toEqual("s2");
        expect(firstAutomatonTransitions["s2"]["1"]).toEqual("s2");

        expect(secondAutomatonTransitions["s0"]["a"]).toEqual("s0");
        expect(secondAutomatonTransitions["s0"]["b"]).toEqual("s0");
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

        const correctFirstAutomatonAcceptingStates : Set<string> = new Set(["s1"]);
        const correctSecondAutomatonAcceptingStates : Set<string> = new Set(["s0"]);

        expect(firstAutomatonAcceptingStates).toEqual(correctFirstAutomatonAcceptingStates);
        expect(secondAutomatonAcceptingStates).toEqual(correctSecondAutomatonAcceptingStates);
    })


})

