
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Register from "./views/visitor/Register";
import VisitorPass from "./views/visitor/VisitorPass";
import TrackRequest from "./views/visitor/TrackRequest";

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Register</Link> {" | "}
        <Link to="/visitor-pass">Visitor Pass</Link> {" | "}
        <Link to="/track-request">Track Request</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/visitor-pass" element={<VisitorPass />} />
        <Route path="/track-request" element={<TrackRequest />} />
      </Routes>
    </BrowserRouter>
  );

}

export default App;