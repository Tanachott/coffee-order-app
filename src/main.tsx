import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/ibm-plex-sans-thai/400.css'
import '@fontsource/ibm-plex-sans-thai/500.css'
import '@fontsource/ibm-plex-sans-thai/600.css'
import '@fontsource/noto-serif-thai/500.css'
import '@fontsource/noto-serif-thai/600.css'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/fraunces/full-italic.css'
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
