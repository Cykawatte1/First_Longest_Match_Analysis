import "../structure/ControlBar.ts";


//Funktion um die eAEF DSL an die Logik zu senden
//Eingabe: Die DSL aufgeteilt in ihre einzelteile als Array
//die Funktionen der Logik, die die gespaltenen String Elemente annehmen müssen noch definiert werden
export function eAEFDowncast(name : string, regex : string, syntax : string, final : string[]) : void {
    //dsl[0] : @Name
    //dsl[1] : @Regex
    //dsl[2] : automata-golf DSL-syntax
    //dsl[3 bis n-1] : @Final (ein dsl Eintrag enthält ein vollständigen @Final Block, also ein @Final Block pro array Index)
    console.log(name);
    console.log(regex)
    console.log(syntax)
    console.log(`hallo ${final[0]} und ${final[1]} oder so`);
}

