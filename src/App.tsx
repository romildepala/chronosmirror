import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

// The site has one page. Anything that isn't the home page shows a friendly "not found".
// ("/chronosmirror" is the temporary GitHub Pages address.)
function App() {
  const path = window.location.pathname.replace(/\/+$/, "").replace(/\/index\.html$/, "");
  const isHome = path === "" || path === "/chronosmirror";
  return isHome ? <Home /> : <NotFound />;
}

export default App;
