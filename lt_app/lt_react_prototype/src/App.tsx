import { Toaster } from "react-hot-toast";
import Explore from "./modules/Explore/Explore";

function App() {
  return (
    // App Shell
    <div className="relative">
      <Toaster/>
      <Explore/>
    </div>
  )
}

export default App
