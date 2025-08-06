import React from "react";
import AppRouter from "./config/Router";

import { UseAppContextProvider } from "./context/AppContext";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

const App = () => {
  return (
    <UseAppContextProvider>
      <AppRouter />
      <ToastContainer />
    </UseAppContextProvider>
  );
};

export default App;
