import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { FilterProvider } from './context/FilterContext'
import { ConnectionProvider } from './context/ConnectionContext'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL !== '/' ? import.meta.env.BASE_URL.replace(/\/$/, '') : undefined}>
      <ConnectionProvider>
        <FilterProvider>
          <App />
        </FilterProvider>
      </ConnectionProvider>
    </BrowserRouter>
  </StrictMode>
)
