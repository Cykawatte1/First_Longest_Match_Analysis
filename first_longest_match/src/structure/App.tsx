import { useState, useEffect } from 'react'
import Canvas from './Canvas.tsx'
import TriplesTokens from './TriplesTokens.tsx'
import ControlBar from "./ControlBar.tsx";
import Console from "./Console.tsx";
import { subscribeToLogs } from "../logik/Application.ts";
import {useTable} from "./useTable.ts"; // Importieren
import {useEdges} from "./useEdges.ts";
import {useNodes} from "./useNodes.ts";



export default function App() {
    const [logs, setLogs] = useState<string[]>([]);
    const [rows, fillRows] = useTable();
    const [nodes, fillNodes, onNodesChange] = useNodes();
    const [edges, fillEdges, onEdgesChange] = useEdges();

    const fillCanvas = () => {
        fillNodes();
        // fillEdges();
    }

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
                <Canvas canvasNodes={nodes} canvasEdges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}/>
                <TriplesTokens tableData={rows} />
                <ControlBar onClickTriples={fillRows} onClickCanvas={fillCanvas}/>
                <Console logs={logs} /> {/* Logs weitergeben */}
            </div>
        </>
    )
}
