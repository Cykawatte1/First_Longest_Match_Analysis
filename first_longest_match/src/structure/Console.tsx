import { useEffect, useRef } from "react";

interface ConsoleProps {
    logs: string[];
}

export default function Console({ logs }: ConsoleProps) {
    const textAreaRef = useRef<HTMLTextAreaElement>(null);

    // Automatisch nach unten scrollen, wenn neue Logs kommen
    useEffect(() => {
        if (textAreaRef.current) {
            textAreaRef.current.scrollTop = textAreaRef.current.scrollHeight;
        }
    }, [logs]);

    return(
        <>
            <div className={"quarter-4"}>
                <label>
                    <h1>Console log:</h1>
                </label>
                <div className={"console-log"}>
                    <textarea
                        ref={textAreaRef}
                        rows={37}
                        cols={10}
                        placeholder={"Warte auf Eingabe..."}
                        value={logs.join('\n')} // Logs hier anzeigen
                        readOnly // Nutzer soll hier nicht tippen können
                        style={{ fontFamily: 'monospace' }}
                    ></textarea>
                </div>
            </div>
        </>
    )
}