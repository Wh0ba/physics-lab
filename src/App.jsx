import { useState } from "react";
import HomePage from "./components/HomePage";
import ExperimentShell from "./components/ExperimentShell";

export default function App() {
  const [activeExp, setActiveExp] = useState(null);
  return activeExp
    ? <ExperimentShell exp={activeExp} onBack={() => setActiveExp(null)} />
    : <HomePage onSelect={setActiveExp} />;
}
