// main.jsx: the start of the front, it puts React in the div root of index.html
// why: BrowserRouter (S7) and Provider (S8) are put once here, around the whole app
import React from 'react'; // React for JSX
import ReactDOM from 'react-dom/client'; // to show the app in the page
import { BrowserRouter } from 'react-router-dom'; // the router of S7, once at the root
import { Provider } from 'react-redux'; // gives the store to all the components (S6, S8)
import { store } from './redux/store'; // my store with auth inside
import App from './App'; // all my routes
import './index.css'; // my styles
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);