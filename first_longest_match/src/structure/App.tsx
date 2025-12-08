import { useState } from 'react'
import './App.css'

export default function App() {
  //const [count, setCount] = useState(0)

  return (
    <>
      <main>
          <div className={"canvas"}>
              <label>
                  <h1>Canvas:</h1>
                  <div className={"canvas-border"}></div>
              </label>
          </div>


          <div className={"triples-tokens"}>
              <label>
                  <h1>Triples:</h1>
              </label>
              <div className={"table"}>
                  <table>
                      <thead>
                      <tr>
                          <th scope={"col"}>#</th>
                          <th scope={"col"}>State</th>
                          <th scope={"col"}>Input</th>
                          <th scope={"col"}>Output</th>
                      </tr>
                      </thead>
                      <tbody>
                      <tr>
                          <th scope={"row"}>1</th>
                          <td>q0</td>
                          <td>a</td>
                          <td>q1</td>
                      </tr>
                      <tr>
                          <th scope={"row"}>2</th>
                          <td>q1</td>
                          <td>a</td>
                          <td>q3</td>
                      </tr>
                      <tr>
                          <th scope={"row"}>3</th>
                          <td>q3</td>
                          <td>a</td>
                          <td>q3</td>
                      </tr>
                      </tbody>
                  </table>
              </div>
          </div>


          <div className={"conotrol-bar"}>
              <label>
                  <h1>Control Panel:</h1>
              </label>
              <div className={"control-panel"}>
                  <div className={"buttons"}>
                      <button>Play</button>
                      <button>Back</button>
                      <button>Beginning</button>
                      <button>End</button>
                      <button>Auto-Play</button>
                      <button>Reset</button>
                      <button>Import</button>
                      <button>Export DSL</button>
                      <button>Export JSON</button>
                  </div>
                  <textarea rows={20} cols={5}>DSL Eingabe...</textarea>
                  <div className={"legende"}>
                      <h2>Legende:</h2>
                      <ul>
                          <li>Beispiel 1</li>
                          <li>Beispiel 2</li>
                          <li>Beispiel 3</li>
                      </ul>
                  </div>
              </div>
          </div>


          <div className={"console"}>
              <label>
                  <h1>Console log:</h1>
              </label>
              <div className={"console-log"}>
                  <textarea rows={40} cols={10}>DSL Eingabe...</textarea>
              </div>
          </div>
      </main>
    </>
  )
}
