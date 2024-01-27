import { Toaster } from "react-hot-toast";
import LearnTreeLogo from "./components/UtilComponents/LtLogo";
import { Outlet } from "react-router-dom";

function App() {
  return (
    // App Shell
    <div className="relative flex flex-col h-screen">
      <div id='header' className="px-8 py-2 shadow-md">
        <LearnTreeLogo size={0.25} />
      </div>
      <Toaster/>
      <Outlet/>
    </div>
  )
}

export default App
