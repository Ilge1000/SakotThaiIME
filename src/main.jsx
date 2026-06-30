import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AppElectron from './AppElectron.jsx'

const isElectron = !!window.electronAPI?.isElectron;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isElectron ? <AppElectron /> : <App />}
  </StrictMode>,
)
