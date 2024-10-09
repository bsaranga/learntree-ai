import { Toaster } from "react-hot-toast";
import LearnTreeLogo from "./components/UtilComponents/LtLogo";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import runMutationObserver from "./utilities/mutationObserver";
import Button from "./components/UtilComponents/Button";
import { authProvider } from "./utilities/auth/authProvider";
import { getUserInfo } from "./services/authService";
import useAuthStore from "./stores/authStore";
import IUserIdentity from "./types/UserIdentity";

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const userIdentity = useAuthStore(state => state.userIdentity);

  useEffect(() => {
    runMutationObserver(location.pathname);
    
    // Initialize auth state from server
    getUserInfo()
      .then((user: IUserIdentity | null) => {
        useAuthStore.setState({ userIdentity: user })
      })
      .catch(error => {
        console.error(error);
      });

  }, [location]);

  return (
    // App Shell
    <div className="relative flex flex-col h-screen">
      <div id='header' className="flex justify-between px-8 py-2 shadow-md z-10">
        <LearnTreeLogo size={0.24} />
        <div className="flex items-center">
          <img className="rounded-full w-11 h-11" referrerPolicy="no-referrer" src={userIdentity?.pictureUrl}></img>
          <Button onClick={async () => {
            await authProvider.signout();
            navigate('/', { replace: true });
          }} type="text">Logout</Button>
        </div>
      </div>
      <Toaster/>
      <Outlet/>
    </div>
  )
}

export default App
