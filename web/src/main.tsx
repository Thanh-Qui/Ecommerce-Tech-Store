import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Lets every component read and change the URL (<Link>, useParams, useNavigate...) */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
