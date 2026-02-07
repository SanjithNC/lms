import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { LibraryProvider } from './context/LibraryContext'
import './infrastructure/migrateLStoIDB'  // Make migration available

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <LibraryProvider>
            <App />
        </LibraryProvider>
    </React.StrictMode>,
)
