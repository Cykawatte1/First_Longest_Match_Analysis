import { useState, useEffect } from 'react'
import Canvas from './Canvas.tsx'
import TriplesTokens from './TriplesTokens.tsx'
import ControlBar from "./ControlBar.tsx";
import Console from "./Console.tsx";
import { subscribeToLogs } from "../logik/Application.ts"; // Importieren



export default function App() {
    const [logs, setLogs] = useState<string[]>([]);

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
                <TriplesTokens />
                <ControlBar />
                <Console logs={logs} /> {/* Logs weitergeben */}
            </div>
        </>
    )
}
