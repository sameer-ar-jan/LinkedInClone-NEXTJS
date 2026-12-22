import React from "react";
import ReactDOM from "react-dom";
import "./index.css";
import { Provider } from "react-redux";
import store from "./app/store";
import Demo from "./Demo";
import * as serviceWorker from "./serviceWorker";

const root = document.getElementById("root");
if (process.env.REACT_APP_MODE === "firebase") {
  import("./App").then(({ default: App }) => {
    ReactDOM.render(<Provider store={store}><App /></Provider>, root);
  });
} else {
  ReactDOM.render(<Demo />, root);
}
serviceWorker.unregister();
