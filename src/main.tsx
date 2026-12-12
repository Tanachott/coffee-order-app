import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/prompt/400.css'
import '@fontsource/prompt/500.css'
import '@fontsource/prompt/600.css'
import './index.css'
import App from './App'
import { StoreProvider } from './store'
import { MenuProvider } from './menu'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* HashRouter → รีเฟรชหน้าบน GitHub Pages ได้โดยไม่ 404 */}
    <HashRouter>
      <MenuProvider>
        <StoreProvider>
          <App />
        </StoreProvider>
      </MenuProvider>
    </HashRouter>
  </React.StrictMode>,
)
