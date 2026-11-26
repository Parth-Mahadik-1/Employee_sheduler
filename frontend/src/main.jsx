import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import DemoEntry from './DemoEntry.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode><DemoEntry /></StrictMode>,
)
