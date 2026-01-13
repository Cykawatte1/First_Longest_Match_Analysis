import {
    ReactFlow,
    Background,
    Controls, type OnNodesChange, type OnEdgesChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type {edge} from "./useEdges.ts";
import type {node} from "./useNodes.ts";


//Ansammlung aller Zustände
// const initialNodes = [
//     {
//         id: 'n1',
//         position: { x: 100, y: 100 },
//         data: { label: 'q0' },
//         style: {
//             width: 50,           // Breite festlegen
//             height: 50,          // Höhe festlegen (gleich wie Breite)
//             borderRadius: '50%',
//             display: 'flex',     // Text zentrieren
//             alignItems: 'center',
//             justifyContent: 'center',
//             backgroundColor: '#fff',
//             border: '1px solid #000',
//             color: '#000'
//         }
//     },
//     {
//         id: 'n2',
//         position: { x: 350, y: 350 },
//         data: { label: 'q1' },
//         style: {
//             width: 50,
//             height: 50,
//             borderRadius: '50%',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             backgroundColor: '#fff',
//             border: '1px solid #000',
//             color: '#000'
//         }
//     },
// ];
//
// const initialEdges = [
//     {
//         id: 'n1-n2',
//         source: 'n1',
//         target: 'n2',
//         type: 'straight',
//         label: 'a',
//         // Die Definition des Markers
//         markerEnd: {
//             type: MarkerType.ArrowClosed,
//             width: 20,
//             height: 20,
//             color: '#FFF', // Farbe muss gesetzt sein!
//         },
//         style: {
//             strokeWidth: 2,
//         }
//     }
// ];

interface CanvasProps {
    canvasNodes: node[],
    canvasEdges: edge[];
    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
}

export default function Canvas({canvasNodes, canvasEdges, onNodesChange, onEdgesChange} : CanvasProps) {

    // const onNodesChange = useCallback(
    //     (changes) => setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    //     [],
    // );

    // const onEdgesChange = useCallback(
    //     (changes) => setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    //     [],
    // );



    return (
        <div className="quarter-1">
            <label>
                <h1>Canvas:</h1>
            </label>
            <div className="canvas" style={{ width: '82%', height: '95%', border: '1px solid #ccc' }}>
                <ReactFlow
                    nodes={canvasNodes}
                    edges={canvasEdges}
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