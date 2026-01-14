import type {GuiTriple} from "../logik/Application.ts";
import {useState} from "react";
import {getTriples} from "../controller/ControlbarController.ts";

export function useTable() {
    const [rows, setRows] = useState<GuiTriple[]>([]);

    /**
     * Hauptfunktion um die Zeilen in der Triples Tabelle zu zeichnen
     */
    const  fillRows = () => {
        const newTriples : GuiTriple[] = getTriples();
        setRows([...newTriples]);  // [...] -> die 3 Punkte erzwingen, dass React eine Kopie des Arrays erstellt, wodurch finally das rerendering erzwungen wird.
    }

    return [rows, fillRows] as const;
}