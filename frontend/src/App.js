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
import { useDispatch, useSelector } from "react-redux";
import { setEmpId } from "./reducer/authSlice";
import { useEffect } from "react";

function App() {

  const dispatch = useDispatch();

  const empId = useSelector((state) => state.auth.empId); 
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const empIdFromUrl1 = params.get("empId");
    const empIdFromUrl2 = params.get("empid");
    const empIdFromUrl3 = params.get("emp_id");
    if (empIdFromUrl1) {
      dispatch(setEmpId(empIdFromUrl1));
    }else if(empIdFromUrl2){
       dispatch(setEmpId(empIdFromUrl2));
    }else if(empIdFromUrl3){
       dispatch(setEmpId(empIdFromUrl3));
    }
  }, [dispatch]);

  console.log("empId from redux:", empId);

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
