import logo from "./logo.svg";
import "./App.css";
import { ThemeProvider } from "@emotion/react";
import { tokens } from "./theme";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import router from "./routes/router";
import store from "./redux/store/store";
import Loading from "./backdrop/loading";
import ScrollTop from "./components/third-party/ScollTop";

function App() {
  return (
    <ThemeProvider theme={tokens}>
      <ScrollTop>
        <Provider store={store}>
          <Loading />
          <RouterProvider router={router}></RouterProvider>
        </Provider>
      </ScrollTop>
    </ThemeProvider>
  );
}

export default App;
