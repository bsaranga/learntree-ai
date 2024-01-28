import { Toaster } from "react-hot-toast";
import LearnTreeLogo from "./components/UtilComponents/LtLogo";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import runMutationObserver from "./mutationObserver";
import Button from "./components/UtilComponents/Button";
import { authProvider } from "./services/authProvider";

function App() {
  let location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    runMutationObserver();
  }, [location]);

  return (
    // App Shell
    <div className="relative flex flex-col h-screen">
      <div id='header' className="flex justify-between px-8 py-2 shadow-md z-10">
        <LearnTreeLogo size={0.24} />
        <Button onClick={async () => {
          await authProvider.signout();
          navigate('/', { replace: true });
        }} type="text">Logout</Button>
      </div>
      <Toaster/>
      <Outlet/>
    </div>
  )
}

export default App
