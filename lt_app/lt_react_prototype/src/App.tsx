import { Toaster } from "react-hot-toast";
import LearnTreeLogo from "./components/UtilComponents/LtLogo";
import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import runMutationObserver from "./mutationObserver";

function App() {
  let location = useLocation();

  useEffect(() => {
    runMutationObserver();
  }, [location]);

  return (
    // App Shell
    <div className="relative flex flex-col h-screen">
      <div id='header' className="px-8 py-2 shadow-md z-10">
        <LearnTreeLogo size={0.24} />
      </div>
      <Toaster/>
      <Outlet/>
    </div>
  )
}

export default App
