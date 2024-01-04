import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { StrictMode } from 'react'

// eslint-disable-next-line
if ((window as any).__vars__.ISDEV) {
  import('simple-zustand-devtools').then(devtools => {
    import('./store.ts').then(useStore => {
      devtools.mountStoreDevtool('APP_STATE', useStore.default);
    })
  }) 
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)