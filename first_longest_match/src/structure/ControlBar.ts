import './ControlBar.ts';
import { eAEFDowncast } from "../controller/ControlbarController.ts";

export interface dslElement {
    name: string | null,
    regex: string | null,
    dslSyntax: string[],
    finals: string[]
}

export function eAEFSplitter() {
    const dslElement = document.getElementById("dsl-textarea") as HTMLTextAreaElement;
    const dsl : string = dslElement.value;

    //Erstellung eines string[] wo alle lines die nicht leer sind drinne gespeichert sind
    const lines : string[] = dsl.split('\n').map(line => line.trim()).filter(line => line.length > 0);

    const result : dslElement = {
        name : null,
        regex : null,
        dslSyntax : [],
        finals : [],
    };

    // Regex um die Tags ausfindig zu machen
    const nameRegex = /#\s*@NAME\s+(.*)/;
    const regexRegex = /#\s*@REGEX\s+(.*)/;
    const finalRegex = /#\s*@FINAL\s+(.*)/;

    for (const line of lines) {
        let match;

        match = line.match(nameRegex);
        if (match) {
            result.name = match[1];
            continue;
        }
        match = line.match(regexRegex);
        if (match) {
            result.regex = match[1];
            continue;
        }
        match = line.match(finalRegex);
        if (match) {
            result.finals.push(match[1].trim());
            continue;
        }
        if (!line.startsWith('#')) {
            result.dslSyntax.push(line);
            continue;
        }
    }
    eAEFDowncast(result);
}


