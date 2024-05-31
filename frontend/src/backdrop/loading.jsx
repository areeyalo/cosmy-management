import React from "react";
import { Spinner } from "reactstrap";
import { useSelector } from "react-redux";

const Loading = () => {
  const state = useSelector((state) => state.loading);

  return (
    <>
      {state.loading ? (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        >
          <Spinner color="primary">{null}</Spinner>
        </div>
      ) : null}
    </>
  );
};

export default Loading;
