import {useCallback, useState} from "react";
import {applyEdgeChanges, type EdgeChange, MarkerType, type OnEdgesChange} from "@xyflow/react";
import type {GuiTriple} from "../logik/Application.ts";
import {getTriples} from "../controller/ControlbarController.ts";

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

    const fillEdges = () => {
        const newTriples : GuiTriple[] = getTriples();
        const newEdges : edge[] = newTriples.map((triple: GuiTriple) => {
            return {
                id : `n${triple.mode.substring(1)}-n${triple.output.substring(1)}e${triple.readingTape}`,
                source: `n${triple.mode.substring(1)}`,
                target: `n${triple.output.substring(1)}`,
                label: triple.readingTape,
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    width: 20,
                    height: 20,
                    color: '#FFF',
                },
                style: {
                    strokeWidth: 2
                }
            }
        });
        setEdges(newEdges);
    }
    console.log(edges)
    return [edges, fillEdges, onEdgesChange] as const;
}