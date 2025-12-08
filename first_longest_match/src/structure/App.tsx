//import { useState } from 'react'
import './App.css'
import Canvas from './Canvas.tsx'
import TriplesTokens from './TriplesTokens.tsx'
import ControlBar from "./ControlBar.tsx";
import Console from "./Console.tsx";

export default function App() {
  //const [count, setCount] = useState(0)

  return (
    <>
        <div className={"main"}>
        <Canvas />
        <TriplesTokens />
        <ControlBar />
        <Console />
      </div>
    </>
  )
}
