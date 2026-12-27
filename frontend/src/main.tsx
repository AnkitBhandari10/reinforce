import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Today } from './Today'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Today />
  </StrictMode>,
)
