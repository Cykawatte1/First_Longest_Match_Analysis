import type {GuiTriple} from "../logik/Application.ts";

interface TriplesTokensProps {
    tableData : GuiTriple[];
}

export default function TriplesTokens({tableData} : TriplesTokensProps) {

    return(
        <>
            <div className={"quarter-2"}>
                <label>
                    <h1>Triples:</h1>
                </label>
                <div className={"triples-tokens"}>
                    <table>
                        <thead>
                        <tr>
                            <th scope={"col"}>#</th>
                            <th scope={"col"}>State</th>
                            <th scope={"col"}>Input</th>
                            <th scope={"col"}>Output</th>
                            <th scope={"col"}>Rule</th>
                        </tr>
                        </thead>
                        <tbody>
                            {tableData.map((row : GuiTriple, index : number) => (
                                <tr key={`${row.mode}-${row.readingTape}-${index}`}>
                                    <th scope={"row"}>{index + 1}</th>
                                    <td>{row.mode}</td>
                                    <td>{row.readingTape}</td>
                                    <td>{row.output}</td>
                                    <td>{row.rule}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}