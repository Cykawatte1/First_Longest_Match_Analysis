import type {dslElement} from "../structure/ControlBar.ts";
import type {FlmAnalysisResult} from "../dfa/dfaTypes.ts";
import type {GuiTriple} from "../logik/Application.ts";
import {translateFLMAnalysis, setDSLElement, translateDFA} from "../logik/Application.ts";
import {runFlmAnalysis} from "../dfa/flm.ts";
import {processEAEF} from "../logik/dsl/DSL.ts";

describe("test internal application methods" , () => {
    const firstAutomatonInput : string = "010010101";
    const firstAutomatonDSL : dslElement = {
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
            ["q4r2", "S1", "RegexS1"],
            ["q4r_F", "S1", "RegexS1"],
            ["q2r2", "S2", "RegexS2"],
            ["q_Fr2", "S2", "RegexS2"]
        ]
    }
    //NOTE: starting rule may be subject to change
    //NOTE: more tests and examples need to be made to thoroughly test the method
    const correctGuiTriples : GuiTriple[] = [
        {mode : "N", readingTape : "*q0r0*010010101", output : "", rule : "start"},
        {mode : "N", readingTape : "*q1r1*10010101", output : "", rule : "normal-productive-nonfinal"},
        {mode : "S2", readingTape : "*q2r2*0010101", output : "", rule : "normal-enter-lookahead"},
        {mode : "S2", readingTape : "0*q3r1*010101", output : "", rule : "lookahead-productive-nonfinal"},
        {mode : "S2", readingTape : "00*q3r_F*10101", output : "", rule : "lookahead-productive-nonfinal"},
        {mode : "S1", readingTape : "*q4r_F*0101", output : "", rule : "lookahead-update-candidate"},
        {mode : "N", readingTape : "*q0r0*0101", output : "S1", rule : "lookahead-backtrack-output"},
        {mode : "N", readingTape : "*q1r1*101", output : "S1", rule : "normal-productive-nonfinal"},
        {mode : "S2", readingTape : "*q2r2*01", output : "S1", rule : "normal-enter-lookahead"},
        {mode : "S2", readingTape : "0*q3r1*1", output : "S1", rule : "lookahead-productive-nonfinal"},
        {mode : "S1", readingTape : "*q4r2*", output : "S1", rule : "lookahead-update-candidate"}
    ]

    //idee: funktionen von instance in application weiter entkoppeln und eigenes objekt mit selben feldern wie
    //instance aufstellen. verhindert mögliche (nebenläufige) konflikte

    setDSLElement(firstAutomatonDSL);
    translateDFA();

    const result : FlmAnalysisResult = runFlmAnalysis(processEAEF(firstAutomatonDSL), firstAutomatonInput);

    test("internalTriple to guiTriple conversion correct", () => {
        const guiTriples : GuiTriple[] = translateFLMAnalysis(result, firstAutomatonInput);

        //for-schleife hat nicht korrekt funktioniert...
        expect(guiTriples[0]).toEqual(correctGuiTriples[0]);
        expect(guiTriples[1]).toEqual(correctGuiTriples[1]);
        expect(guiTriples[2]).toEqual(correctGuiTriples[2]);
        expect(guiTriples[3]).toEqual(correctGuiTriples[3]);
        expect(guiTriples[4]).toEqual(correctGuiTriples[4]);
        expect(guiTriples[5]).toEqual(correctGuiTriples[5]);
        expect(guiTriples[6]).toEqual(correctGuiTriples[6]);
        expect(guiTriples[7]).toEqual(correctGuiTriples[7]);
        expect(guiTriples[8]).toEqual(correctGuiTriples[8]);
        expect(guiTriples[9]).toEqual(correctGuiTriples[9]);
        expect(guiTriples[10]).toEqual(correctGuiTriples[10]);
    })

    test("correct output", () => {
        const correctOutput : string = "S1S1";
        let output : string = "";

        for (const tokenInstance of result.tokens) {
            output = output + tokenInstance.tokenId;
        }

        expect(output).toEqual(correctOutput);
    })
})