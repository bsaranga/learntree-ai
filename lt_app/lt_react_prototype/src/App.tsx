import { Toaster } from "react-hot-toast";
import Explore from "./modules/Explore/Explore";
import LearnTreeLogo from "./components/UtilComponents/LtLogo";

function App() {
  return (
    // App Shell
    <div className="relative flex flex-col h-screen">
      <div className="px-8 py-2 shadow-md">
        <LearnTreeLogo size={0.25} />
      </div>
      <Toaster/>
      <Explore/>
    </div>
  )
}

export default App
