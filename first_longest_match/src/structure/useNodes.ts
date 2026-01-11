import {useCallback, useState} from "react";
import {getTriples} from "../controller/ControlbarController.ts";
import type {GuiTriple} from "../logik/Application.ts";
import {
    applyNodeChanges,
    type NodeChange,
    type OnNodesChange
} from "@xyflow/react";


export interface node {
    id: string;
    position: {x: number, y: number};
    data: {label: string};
    style: {
        width: number;           // Breite festlegen
        height: number;          // Höhe festlegen (gleich wie Breite)
        borderRadius: string;
        display: string;     // Text zentrieren
        alignItems: string;
        justifyContent: string;
        backgroundColor: string;
        border: string;
        color: string;
    }
}

export function useNodes() {
    const [nodes, setNodes] = useState<node[]>([]);

    const onNodesChange: OnNodesChange = useCallback(
        (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds) as node[]),
        []
    );

    const fillNodes = () => {
        const newTriples : GuiTriple[] = getTriples();
        const consumedNodes: string[] = [];
        const newNodes : node[] = newTriples.flatMap((triple : GuiTriple, index : number) => {

            const nodeConsumed : boolean = consumedNodes.some(node => node === triple.mode);
            if(nodeConsumed) {return [];}
            consumedNodes.push(triple.mode);

            return {
                id : `n${triple.mode.substring(1)}`,
                position: {x: (index + 1) * 100, y: (index + 1) * 100},
                data : {label : triple.mode},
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
            }

        });
        setNodes(newNodes);
    }
    console.log(nodes)
    return [nodes, fillNodes, onNodesChange] as const;
}