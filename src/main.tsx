import { createRoot } from "react-dom/client";
import Chart from "chart.js/auto";
import App from "./App";
import "./index.css";

// The home page draws its chart with window.Chart (it used to load from a CDN).
window.Chart = Chart;

createRoot(document.getElementById("root")!).render(<App />);
