import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { StrictMode } from 'react'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import Error from './components/UtilPages/Error.tsx'
import DesignSystem from './components/UtilPages/DesignSys.tsx'
import Login from './pages/Login.tsx'
import Experiments from './components/UtilPages/Experiments.tsx'
import { __initializeGlobalState } from './globalState.ts'
import ChatInterface from './pages/ChatInterface.tsx'
import Explore from './modules/Explore/Explore.tsx'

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
        path: "/explore",
        element: <Explore/>,
      },
      {
        path: "/chat",
        element: <ChatInterface/>
      }
    ]
  },
  {
    path: "/login",
    element: <Login/>,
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
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)