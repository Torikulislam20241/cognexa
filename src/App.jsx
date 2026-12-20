import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Team from "./pages/Team";
import Publications from "./pages/Publications";
import OpenPositions from "./pages/OpenPositions";
import Contact from "./pages/Contact";
import MemberProfile from "./pages/MemberProfile";
import NotFound from "./pages/NotFound";

// Note: Research (pages/Research.jsx + data/research.js) is kept in the
// source for future use but is not routed or linked in the navigation.

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/team" element={<Team />} />
        <Route path="/team/:slug" element={<MemberProfile />} />
        <Route path="/publications" element={<Publications />} />
        <Route path="/open-positions" element={<OpenPositions />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
