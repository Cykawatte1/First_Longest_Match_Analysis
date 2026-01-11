import type {GuiTriple} from "../logik/Application.ts";
import {useState} from "react";
import {getTriples} from "../controller/ControlbarController.ts";

export function useTable() {
    const [rows, setRows] = useState<GuiTriple[]>([]);

    const  fillRows = () => {
        const newTriples : GuiTriple[] = getTriples();
        setRows(newTriples);
    }

    return [rows, fillRows] as const;
}