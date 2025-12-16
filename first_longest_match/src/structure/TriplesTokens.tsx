export default function TriplesTokens() {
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
                        <tr>
                            <th scope={"row"}>1</th>
                            <td>q0</td>
                            <td>a</td>
                            <td>q1</td>
                            <td>??</td>
                        </tr>
                        <tr>
                            <th scope={"row"}>2</th>
                            <td>q1</td>
                            <td>a</td>
                            <td>q3</td>
                            <td>??</td>
                        </tr>
                        <tr>
                            <th scope={"row"}>3</th>
                            <td>q3</td>
                            <td>a</td>
                            <td>q3</td>
                            <td>??</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}