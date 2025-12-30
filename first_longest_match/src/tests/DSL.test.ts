import {processDSL, processEAEF} from "../logik/dsl/DSL";
import type {StateId, DfaDefinition, TokenId} from "../dfa/dfaTypes.ts";
import type {dslElement} from "../structure/ControlBar.ts";



describe("testing processEAEF/eAEF to DFA conversion", () => {
    const firstAutomatonDSL : dslElement = {
        name: "F1",
        regex: "0*1+",
        dslSyntax: [".s0 -0> s0 -1> (s1) -1> s1 -0> s2 -0> -1> s2;"],
        finals: [["s1", "F1", "0*1+"]] //da nur ein final zustand, kann es hier nur einen Automaten geben
    }

    const secondAutomatonDSL : dslElement = {
        name: "F2",
        regex: "a*b*",
        dslSyntax: [".s0 -a> -b> (s0);"],
        finals: [["s0", "F2", "a*b*"]]
    }

    const thirdAutomatonDSL : dslElement = {
        name: "F3",
        regex: "A|B",
        dslSyntax: [".z0 -A> z1;z0 -B> (z1);z1 -A> -B> z2; z2 -A> -B> z2;"],
        finals: [["z1", "F3", "A|B"]]
    }

    const fourthAutomatonDSL : dslElement = {
        name: "ProductAutomaton_1d",
        regex: "0(10(1+(10(10)*+00*)1)+1)",
        dslSyntax: [
            ".q0r0 -0> q1r1;",
            "q0r0 -1> q_Fr_F;",
            "q1r1 -0> q_Fr_F;",
            "q1r1 -1> (q2r2);",
            "(q2r2) -0> q3r1;",
            "(q2r2) -1> q_Fr_F;",
            "q3r1 -0> q3r_F;",
            "q3r1 -1> (q4r2);",
            "q3r_F -0> q3r_F;",
            "q3r_F -1> (q4r_F);",
            "(q4r_F) -0> q_Fr_F;",
            "(q4r_F) -1> q_Fr_F;",
            "(q4r2) -0> q_Fr1;",
            "(q4r2) -1> q_Fr_F;",
            "q_Fr_F -0> q_Fr_F;",
            "q_Fr_F -1> q_Fr_F;",
            "q_Fr1 -0> q_Fr_F;",
            "q_Fr1 -1> (q_Fr2);",
            "(q_Fr2) -0> q_Fr1;",
            "(q_Fr2) -1> q_Fr_F;"
        ],
        finals: [
            ["q4r2", "S1", "RegexPlaceholderS1"],
            ["q4r_F", "S1", "RegexPlaceholderS1"],
            ["q2r2", "S2", "RegexPlaceholderS2"],
            ["q_Fr2", "S2", "RegexPlaceholderS2"]
        ]
    }

    const firstAutomaton : DfaDefinition = processEAEF(firstAutomatonDSL);
    const secondAutomaton : DfaDefinition = processEAEF(secondAutomatonDSL);
    const thirdAutomaton : DfaDefinition = processEAEF(thirdAutomatonDSL);
    const fourthAutomaton : DfaDefinition = processEAEF(fourthAutomatonDSL);

    test("automaton finalTokens are correctly translated", () => {
        const correctFirstAutomatonFinalToken = {tokenId: "F1", priority: 1};
        const correctSecondAutomatonFinalToken = {tokenId: "F2", priority: 1};
        const correctThirdAutomatonFinalToken = {tokenId: "F3", priority: 1};

        const correctFourthAutomatonFinalTokens: Record<StateId, { tokenId: TokenId; priority: number }> = {
            q4r2: {
                tokenId: "S1",
                priority: 1,
            },
            q4r_F: {
                tokenId: "S1",
                priority: 1,
            },
            q2r2: {
                tokenId: "S2",
                priority: 2,
            },
            q_Fr2: {
                tokenId: "S2",
                priority: 2,
            },
        };

        const FirstAutomatonFinalToken = firstAutomaton.finalTokens["s1"];
        const SecondAutomatonFinalToken = secondAutomaton.finalTokens["s0"];
        const ThirdAutomatonFinalToken = thirdAutomaton.finalTokens["z1"];

        expect(FirstAutomatonFinalToken).toEqual(correctFirstAutomatonFinalToken);
        expect(SecondAutomatonFinalToken).toEqual(correctSecondAutomatonFinalToken);
        expect(ThirdAutomatonFinalToken).toEqual(correctThirdAutomatonFinalToken);

        expect(fourthAutomaton.finalTokens["q4r2"]).toEqual(correctFourthAutomatonFinalTokens["q4r2"]);
        expect(fourthAutomaton.finalTokens["q4r_F"]).toEqual(correctFourthAutomatonFinalTokens["q4r_F"]);
        expect(fourthAutomaton.finalTokens["q2r2"]).toEqual(correctFourthAutomatonFinalTokens["q2r2"]);
        expect(fourthAutomaton.finalTokens["q_Fr2"]).toEqual(correctFourthAutomatonFinalTokens["q_Fr2"]);
    })

})

describe("testing processDSL/automata-golf syntax to DFA conversion", () => {
    //test case 1:

    //Automat der 0^n11^m erkennt
    const firstAutomatonInput : string = ".s0 -0> s0 -1> (s1) -1> s1 -0> s2 -0> -1> s2;";
    //Automat der a^nb^m erkennt
    const secondAutomatonInput : string = ".s0 -a> -b> (s0);";
    //Automat der A + B erkennt
    const thirdAutomatonInput : string = ".z0 -A> z1;z0 -B> (z1);z1 -A> -B> z2; z2 -A> -B> z2;";

    const fourthAutomatonInputArr : string[] = [
        ".q0r0 -0> q1r1;",
        "q0r0 -1> q_Fr_F;",
        "q1r1 -0> q_Fr_F;",
        "q1r1 -1> (q2r2);",
        "(q2r2) -0> q3r1;",
        "(q2r2) -1> q_Fr_F;",
        "q3r1 -0> q3r_F;",
        "q3r1 -1> (q4r2);",
        "q3r_F -0> q3r_F;",
        "q3r_F -1> (q4r_F);",
        "(q4r_F) -0> q_Fr_F;",
        "(q4r_F) -1> q_Fr_F;",
        "(q4r2) -0> q_Fr1;",
        "(q4r2) -1> q_Fr_F;",
        "q_Fr_F -0> q_Fr_F;",
        "q_Fr_F -1> q_Fr_F;",
        "q_Fr1 -0> q_Fr_F;",
        "q_Fr1 -1> (q_Fr2);",
        "(q_Fr2) -0> q_Fr1;",
        "(q_Fr2) -1> q_Fr_F;"
    ];

    let fourthAutomatonInput : string = "";

    for (const string of fourthAutomatonInputArr) {
        fourthAutomatonInput = fourthAutomatonInput + string;
    }

    const firstAutomaton : DfaDefinition = processDSL(firstAutomatonInput);
    const secondAutomaton : DfaDefinition = processDSL(secondAutomatonInput);
    const thirdAutomaton : DfaDefinition = processDSL(thirdAutomatonInput);
    const fourthAutomaton : DfaDefinition = processDSL(fourthAutomatonInput);

    test("automaton states are correctly converted", () => {
        const firstAutomatonStates : Set<string> = new Set(firstAutomaton.states);
        const secondAutomatonStates : Set<string> = new Set(secondAutomaton.states);
        const thirdAutomatonStates : Set<string> = new Set(thirdAutomaton.states);
        const fourthAutomatonStates : Set<string> = new Set(fourthAutomaton.states);

        const correctFirstAutomatonStates : Set<string> = new Set(["s0", "s1", "s2"]);
        const correctSecondAutomatonStates : Set<string> = new Set(["s0"]);
        const correctThirdAutomatonStates : Set<string> = new Set(["z0", "z1", "z2"]);
        const correctFourthAutomatonStates : Set<string> = new Set([
            "q0r0", "q1r1", "q2r2", "q3r1", "q3r_F", "q4r_F", "q4r2", "q_Fr_F", "q_Fr1", "q_Fr2"]);

        expect(firstAutomatonStates).toEqual(correctFirstAutomatonStates);
        expect(secondAutomatonStates).toEqual(correctSecondAutomatonStates);
        expect(thirdAutomatonStates).toEqual(correctThirdAutomatonStates);
        expect(fourthAutomatonStates).toEqual(correctFourthAutomatonStates);
    })

    test("automaton alphabet is correctly correctly converted", () => {
        const firstAutomatonAlphabet : Set<string> = new Set(firstAutomaton.alphabet);
        const secondAutomatonAlphabet : Set<string> = new Set(secondAutomaton.alphabet);
        const thirdAutomatonAlphabet : Set<string> = new Set(thirdAutomaton.alphabet);
        const fourthAutomatonAlphabet : Set<string> = new Set(fourthAutomaton.alphabet);

        const correctFirstAutomatonAlphabet : Set<string> = new Set(["0", "1"]);
        const correctSecondAutomatonAlphabet : Set<string> = new Set(["a", "b"]);
        const correctThirdAutomatonAlphabet : Set<string> = new Set(["A", "B"]);
        const correctFourthAutomatonAlphabet : Set<string> = new Set(["0", "1"]);

        expect(firstAutomatonAlphabet).toEqual(correctFirstAutomatonAlphabet);
        expect(secondAutomatonAlphabet).toEqual(correctSecondAutomatonAlphabet);
        expect(thirdAutomatonAlphabet).toEqual(correctThirdAutomatonAlphabet);
        expect(fourthAutomatonAlphabet).toEqual(correctFourthAutomatonAlphabet);
    })

    test("transitions are correctly converted", () => {
        const firstAutomatonTransitions : Record<StateId, Record<string, StateId>> = firstAutomaton.transitions;
        const secondAutomatonTransitions : Record<StateId, Record<string, StateId>> = secondAutomaton.transitions;
        const thirdAutomatonTransitions : Record<StateId, Record<string, StateId>> = thirdAutomaton.transitions;
        const fourthAutomatonTransitions : Record<StateId, Record<string, StateId>> = fourthAutomaton.transitions;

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

        expect(fourthAutomatonTransitions["q0r0"]["0"]).toEqual("q1r1");
        expect(fourthAutomatonTransitions["q0r0"]["1"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q1r1"]["0"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q1r1"]["1"]).toEqual("q2r2");
        expect(fourthAutomatonTransitions["q2r2"]["0"]).toEqual("q3r1");
        expect(fourthAutomatonTransitions["q2r2"]["1"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q3r1"]["0"]).toEqual("q3r_F");
        expect(fourthAutomatonTransitions["q3r1"]["1"]).toEqual("q4r2");
        expect(fourthAutomatonTransitions["q3r_F"]["0"]).toEqual("q3r_F");
        expect(fourthAutomatonTransitions["q3r_F"]["1"]).toEqual("q4r_F");
        expect(fourthAutomatonTransitions["q4r_F"]["0"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q4r_F"]["1"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q_Fr_F"]["0"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q_Fr_F"]["1"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q4r2"]["0"]).toEqual("q_Fr1");
        expect(fourthAutomatonTransitions["q4r2"]["1"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q_Fr1"]["0"]).toEqual("q_Fr_F");
        expect(fourthAutomatonTransitions["q_Fr1"]["1"]).toEqual("q_Fr2");
        expect(fourthAutomatonTransitions["q_Fr2"]["0"]).toEqual("q_Fr1");
        expect(fourthAutomatonTransitions["q_Fr2"]["1"]).toEqual("q_Fr_F");
    })

    test("start states are correctly converted", () => {
        const firstAutomatonStartState : string = firstAutomaton.startState;
        const secondAutomatonStartState : string = secondAutomaton.startState;
        const thirdAutomatonStartState : string = thirdAutomaton.startState;
        const fourthAutomatonStartState : string = fourthAutomaton.startState;

        const correctFirstAutomatonStartState : string = "s0";
        const correctSecondAutomatonStartState : string = "s0";
        const correctThirdAutomatonStartState : string = "z0";
        const correctFourthAutomatonStartState : string = "q0r0";

        expect(firstAutomatonStartState).toBe(correctFirstAutomatonStartState);
        expect(secondAutomatonStartState).toBe(correctSecondAutomatonStartState);
        expect(thirdAutomatonStartState).toBe(correctThirdAutomatonStartState);
        expect(fourthAutomatonStartState).toBe(correctFourthAutomatonStartState);
    })

    test ("accepting states are correctly converted", () => {
        const firstAutomatonAcceptingStates : Set<string> = new Set(firstAutomaton.acceptingStates);
        const secondAutomatonAcceptingStates : Set<string> = new Set(secondAutomaton.acceptingStates);
        const thirdAutomatonAcceptingStates : Set<string> = new Set(thirdAutomaton.acceptingStates);
        const fourthAutomatonAcceptingStates : Set<string> = new Set(fourthAutomaton.acceptingStates);

        const correctFirstAutomatonAcceptingStates : Set<string> = new Set(["s1"]);
        const correctSecondAutomatonAcceptingStates : Set<string> = new Set(["s0"]);
        const correctThirdAutomatonAcceptingStates : Set<string> = new Set(["z1"]);
        const correctFourthAutomatonAcceptingStates : Set<string> = new Set(["q2r2", "q4r_F", "q4r2", "q_Fr2"]);

        expect(firstAutomatonAcceptingStates).toEqual(correctFirstAutomatonAcceptingStates);
        expect(secondAutomatonAcceptingStates).toEqual(correctSecondAutomatonAcceptingStates);
        expect(thirdAutomatonAcceptingStates).toEqual(correctThirdAutomatonAcceptingStates);
        expect(fourthAutomatonAcceptingStates).toEqual(correctFourthAutomatonAcceptingStates);
    })


})

