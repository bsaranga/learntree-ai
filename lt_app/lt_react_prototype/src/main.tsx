import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { StrictMode } from 'react'
import { RouterProvider, createBrowserRouter, redirect } from 'react-router-dom'
import Error from './components/UtilPages/Error.tsx'
import DesignSystem from './components/UtilPages/DesignSys.tsx'
import Login from './pages/Login.tsx'
import Experiments from './components/UtilPages/Experiments.tsx'
import { __initializeGlobalState } from './globalState.ts'
import ChatInterface from './pages/ChatInterface.tsx'
import Explore from './modules/Explore/Explore.tsx'
import { protectedLoader } from './services/protectedLoader.ts'
import { authProvider } from './services/authProvider.ts'

const STRICTMODE: boolean = false;
(window as any).__vars__ = { ISDEV: true, DEBUG_PARSER: false }

// eslint-disable-next-line
if ((window as any).__vars__.ISDEV) {
  import('simple-zustand-devtools').then(devtools => {
    import('./stores/store.ts').then(useStore => {
      devtools.mountStoreDevtool('APP_STATE', useStore.default);
    });
    import('./stores/canvasStore.ts').then(useCanvasStore => {
      devtools.mountStoreDevtool('CANVAS_STATE', useCanvasStore.default);
    })
  }) 
}

__initializeGlobalState();

const router = createBrowserRouter([
  {
    path: "/",
    element: <App/>,
    errorElement: <Error/>,
    children: [
      {
        index: true,
        element: <ChatInterface/>,
        loader: protectedLoader
      },
      {
        path: "explore",
        element: <Explore/>,
        loader: protectedLoader
      },
    ],
  },
  {
    path: "login",
    element: <Login/>,
    action: async ({request}) => {
      const formData = await request.formData();
      const username = formData.get('username');
      const password = formData.get('password');
      await authProvider.signin(username as string, password as string);
      return redirect('/')
    }
  },
  {
    path: "/design",
    element: <DesignSystem/>
  },
  {
    path: "/experiments",
    element: <Experiments/>
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  STRICTMODE ? <StrictMode><RouterProvider router={router} /></StrictMode> : <RouterProvider router={router} />,
)