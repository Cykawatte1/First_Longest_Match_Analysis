import {
    ReactFlow,
    Background,
    Controls,
    applyEdgeChanges,
    applyNodeChanges,
    MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useState, useCallback } from 'react';

//Ansammlung aller Zustände
const initialNodes = [
    {
        id: 'n1',
        position: { x: 100, y: 100 },
        data: { label: 'q0' },
        style: {
            width: 50,           // Breite festlegen
            height: 50,          // Höhe festlegen (gleich wie Breite)
            borderRadius: '50%',
            display: 'flex',     // Text zentrieren
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#fff',
            border: '1px solid #000',
            color: '#000'
        }
    },
    {
        id: 'n2',
        position: { x: 350, y: 350 },
        data: { label: 'q1' },
        style: {
            width: 50,
            height: 50,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#fff',
            border: '1px solid #000',
            color: '#000'
        }
    },
];

const initialEdges = [
    {
        id: 'n1-n2',
        source: 'n1',
        target: 'n2',
        type: 'straight',
        label: 'a',
        // Die Definition des Markers
        markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#FFF', // Farbe muss gesetzt sein!
        },
        style: {
            strokeWidth: 2,
        },
    }
];

export default function Canvas() {
    const [nodes, setNodes] = useState(initialNodes);
    const [edges, setEdges] = useState(initialEdges);

    const onNodesChange = useCallback(
        (changes) => setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
        [],
    );

    const onEdgesChange = useCallback(
        (changes) => setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
        [],
    );



    return (
        <div className="quarter-1">
            <label>
                <h1>Canvas:</h1>
            </label>
            <div className="canvas" style={{ width: '80%', height: '95%', border: '1px solid #ccc' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                >
                    <Background />
                    <Controls />
                </ReactFlow>
            </div>
        </div>
    );
}