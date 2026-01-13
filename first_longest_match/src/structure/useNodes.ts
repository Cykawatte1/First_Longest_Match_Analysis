import {useCallback, useState} from "react";
import {getBacktrackAutomata} from "../controller/ControlbarController.ts";
import type { DfaDefinition } from "../dfa/dfaTypes"
import type {GuiTriple} from "../logik/Application.ts";
import {
    applyNodeChanges,
    type NodeChange,
    type OnNodesChange
} from "@xyflow/react";

interface position {
    x: number;
    y: number;
}

export interface node {
    id: string;
    position: position;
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

    /**
     * Funktion um neue Positionen für Nodes zu berechnen, damit sie nicht auf der selben Stelle generiert werden
     * (eine gute und ausgereifte Funktion muss noch ausgedacht werden, bisher tut es nur das mindeste, aber es ist nicht optimal)
     */
    function computePosition(positionCounter: position): position {
        const currentPosition = { x: positionCounter.x, y: positionCounter.y };
        if (positionCounter.x <= 900) {
            positionCounter.x += 200;
        } else {
            positionCounter.x = 100;
            positionCounter.y += 200;
        }
        return currentPosition;
    }

    /**
     * Funktion um den Startzustand (Node) zu zeichnen
     * @param state der State, der den Startzustand abbildet
     * @param positionCounter der übergebene counter, um die Position zu berechnen
     */
    function drawStartState(state: string, positionCounter: position): node {
        return {
            id: state,
            position: positionCounter,
            data: {label: state},
            style: {
                width: 50,           // Breite festlegen
                height: 50,          // Höhe festlegen (gleich wie Breite)
                borderRadius: '50%',
                display: 'flex',     // Text zentrieren
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'yellow',
                border: '1px solid #000',
                color: '#000'
            }
        }
    }

    /**
     * Funktion um die akzeptierenden Zustände (Nodes) zu zeichnen
     * @param states die states, die die akzeptierenden Zustände zeichnen
     * @param positionCounter der übergebene counter, um die Position zu berechnen
     */
    function drawFinalStates(states: string[], positionCounter: position): node[] {
        const finalStates: node[] = states.map((state: string) => ({
            id: state,
                position: computePosition(positionCounter),
                data: {label: state},
            style: {
                width: 50,           // Breite festlegen
                    height: 50,          // Höhe festlegen (gleich wie Breite)
                    borderRadius: '50%',
                    display: 'flex',     // Text zentrieren
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#fff',
                    border: '1px solid #000',
                    border: '4px double #000', // Doppelkreis festlegen
                    color: '#000'
            }
        }))
        return finalStates;
    }

    /**
     * Hauptfunktion um die Nodes auf dem Canvas zu zeichnen
     */
    const fillNodes = () => {
        const dfaData : DfaDefinition = getBacktrackAutomata();
        let positionCounter: position = {x: 100,y: 100};

        const startStateNode: node = drawStartState(dfaData.startState, positionCounter);
        const finalStateNodes: node[] = drawFinalStates(dfaData.acceptingStates, positionCounter);

        let newNodes: node[] = dfaData.states
            .filter(state => state !== startStateNode.id && !finalStateNodes.map(node => node.id).includes(state)) //filtert nach Nodes die weder Anfangszustand, noch akzeptierender Zustand sind
            .map((state: string): node => ({
            id: state,
                position: computePosition(positionCounter),
                data: {label: state},
            style: {
                width: 50,           // Breite festlegen
                    height: 50,          // Höhe festlegen (gleich wie Breite)
                    borderRadius: '50%',
                    display: 'flex',     // Text zentrieren
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#FFF',
                    border: '1px solid #000',
                    color: '#000'
            }
        }));
        newNodes = [startStateNode, ...newNodes, ...finalStateNodes];
        console.log('newNodes generated');
        console.log(newNodes);
        setNodes(newNodes);
    }


    return [nodes, fillNodes, onNodesChange] as const;
}