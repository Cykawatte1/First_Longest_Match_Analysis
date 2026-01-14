import {useCallback, useState} from "react";
import {applyEdgeChanges, type EdgeChange, MarkerType, type OnEdgesChange} from "@xyflow/react";
import type {GuiTriple} from "../logik/Application.ts";
import {getBacktrackAutomata, getTriples} from "../controller/ControlbarController.ts";
import type {DfaDefinition} from "../dfa/dfaTypes";

export interface edge {
    id: string;
    source: string;
    target: string;
    label: string;
    markerEnd: {
        type: MarkerType;
        width: number;
        height: number;
        color: string;
    };
    style: {
        strokeWidth: number;
    }
}

export function useEdges() {
    const [edges, setEdges] = useState<edge[]>([]);

    const onEdgesChange: OnEdgesChange = useCallback(
        (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds) as edge[]),
        []
    );

    /**
     * Hauptfunktion um die Edges auf dem Canvas zu zeichnen
     */
    const fillEdges = () => {
        const dfaData : DfaDefinition = getBacktrackAutomata();

        // Ein temporäres Objekt, um Symbole pro Verbindung zu sammeln
        const edgeGroups: Record<string, string[]> = {};

        Object.entries(dfaData.transitions).forEach(([state, trans]) => {
            Object.entries(trans).forEach(([inputWord, transState]) => {
                const groupKey = `${state}-${transState}`;

                if (!edgeGroups[groupKey]) {
                    edgeGroups[groupKey] = [];
                }
                edgeGroups[groupKey].push(inputWord);
            });
        });

        // Aus den groupings werden die finalen Edges erstellt
        const newEdges = Object.entries(edgeGroups).map(([groupKey, inputWords]) => {
            const [source, target] = groupKey.split('-');

            return {
                id: groupKey,
                source: source,
                target: target,
                label: inputWords.join(', '), // Symbole mit Komma trennen: "a, b"
                type: 'straight',
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    width: 20,
                    height: 20,
                    color: '#fff',
                },
                style: {
                    strokeWidth: 2
                },
                // Verhindert, dass der Pfeil durch den Text geht
                labelBgPadding: [2, 4],
                labelBgBorderRadius: 2,
                labelBgStyle: { fill: '#fff', color: '#fff', fillOpacity: 0.7 },
            };
        });
        setEdges(newEdges);
    };


    return [edges, fillEdges, onEdgesChange] as const;
}


