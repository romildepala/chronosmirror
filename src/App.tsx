import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

function App() {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path === "" || path === "/index.html" ? <Home /> : <NotFound />;
}

export default App;
