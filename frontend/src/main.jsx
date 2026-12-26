import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { StoreProvider } from './services/store'
import 'leaflet/dist/leaflet.css'
import './index.css'
createRoot(document.getElementById('root')).render(<BrowserRouter><StoreProvider><App /></StoreProvider></BrowserRouter>)
