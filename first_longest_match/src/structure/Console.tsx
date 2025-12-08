export default function Console() {
    return(
        <>
            <div className={"quarter-4"}>
                <label>
                    <h1>Console log:</h1>
                </label>
                <div className={"console-log"}>
                    <textarea rows={37} cols={10} placeholder={"ERROR.."}></textarea>
                </div>
            </div>
        </>
    )
}