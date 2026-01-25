import {eAEFSplitter, flmInputDowncast, clearTextarea, clearInputfield} from './ControlBar'
import { goForward, goBackward, goToBeginning, goToEnd, reset } from '../controller/ControlbarController'

interface ControlBarProps {
    onClickTriples: () => void;
    onClickCanvas: () => void;
}

export default function ControlBar({onClickTriples, onClickCanvas} : ControlBarProps) {

    return(
        <>
            <div className={"quarter-3"}>
                <label>
                    <h1>&nbsp;</h1> {/*<h1>Control Panel:</h1>*/}
                </label>
                <div className={"control-panel"}>
                    <div className={"buttons"}>
                        <input type={"search"} placeholder={"Eingabewort eingeben..."} id={"dsl-searchbar"} />
                        <button onClick={ () => {
                            eAEFSplitter();
                            flmInputDowncast();
                            onClickTriples();
                            onClickCanvas();
                        }}>Play</button>
                        <button onClick={ () => {
                            goForward();
                            onClickTriples();
                        }}>forth</button>
                        <button onClick={ () => {
                            goBackward();
                            onClickTriples();
                        }}>Back</button>
                        <button onClick={ () => {
                            goToBeginning();
                            onClickTriples();
                        }}>Beginning</button>
                        <button onClick={ () => {
                            goToEnd();
                            onClickTriples();
                        }}>End</button>
                        <button>Auto-Play</button>
                        <button onClick={ () => {
                            reset();
                            clearTextarea();
                            clearInputfield();
                            onClickTriples();
                            onClickCanvas();
                        }}>Reset</button>
                        <button>Import</button>
                        <button>Export DSL</button>
                        <button>Export JSON</button>
                    </div>
                    <textarea rows={17} cols={5} placeholder={"DSL eingeben..."} id={"dsl-textarea"}></textarea>
                    <div className={"legende"}>
                        <h2>Legende:</h2>
                        <ul>
                            <li>Startzustand: Gelb 🟨</li>
                            <li>Akzeptierender Zustand: Doppelkreis</li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    )
}