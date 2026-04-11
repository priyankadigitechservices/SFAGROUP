import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store, persistor } from "./redux/store"; // import persistor
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { PersistGate } from "redux-persist/integration/react"; // import PersistGate
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Provider store={store}>
        {/* Wait for redux-persist to load before rendering the app */}
        <PersistGate loading={null} persistor={persistor}>
          <LanguageProvider>
            <ThemeProvider>
              <App />
            </ThemeProvider>
            <ToastContainer 
              position="top-center"
              autoClose={1500}
              hideProgressBar={true}
              newestOnTop={true}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="dark"
            />
          </LanguageProvider>
        </PersistGate>
      </Provider>
    </BrowserRouter>
  </QueryClientProvider>
);
