import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {['127.0.0.1', 'localhost', '::1'].includes(window.location.hostname) && <aside className="gp-local-demo">Local test preview · Invitations and emails here are not live. <a href="https://usandabout.com/">Open Us & About</a></aside>}
    <App />
  </React.StrictMode>,
)
