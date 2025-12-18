import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
// Render the dashboard `Queries` page directly because `App.js` is currently the default CRA scaffold.
import App from './App';
import Login from './pages/Login';
import Register from './pages/Register';
import Forgot from './Forgot';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      {
        // Keep auth-related pages lightweight and outside the full dashboard
        // Render `Login`, `Register` or `Forgot` directly when the path matches.
        // Otherwise fall back to the main `App` which renders the dashboard.
        (function chooseRoot() {
          const p = window.location.pathname || '/';
          if (p.startsWith('/login')) return <Login />;
          if (p.startsWith('/register')) return <Register />;
          if (p.startsWith('/forgot')) return <Forgot />;
          return <App />;
        })()
      }
    </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
