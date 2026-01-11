import { useState, useEffect } from 'react'
import Canvas from './Canvas.tsx'
import TriplesTokens from './TriplesTokens.tsx'
import ControlBar from "./ControlBar.tsx";
import Console from "./Console.tsx";
import { subscribeToLogs } from "../logik/Application.ts";
import {useTable} from "./useTable.ts"; // Importieren


export default function App() {
    const [logs, setLogs] = useState<string[]>([]);
    const [rows, fillRows] = useTable();

    // Beim Start der App einmalig subscriben
    useEffect(() => {
        const unsubscribe = subscribeToLogs((newMessage) => {
            setLogs((prevLogs) => [...prevLogs, newMessage]);
        });

        // Cleanup beim Beenden
        return () => {
            unsubscribe();
        };
    }, []);

    return (
        <>
            <div className={"main"}>
                <Canvas />
                <TriplesTokens tableData={rows} />
                <ControlBar onButtonClick={fillRows}/>
                <Console logs={logs} /> {/* Logs weitergeben */}
            </div>
        </>
    )
}
