import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import {
  AboutPage,
  AdministrationPage,
  EthicsCommitteePage,
  HrPage,
  MessagesPage,
  PoliciesPage,
  VisionMissionPage,
} from "./pages/AboutPages";
import {
  DepartmentDetailPage,
  DepartmentsDirectoryPage,
  ResearchOverviewPage,
} from "./pages/ResearchPages";
import {
  PublicationDetailPage,
  PublicationsPage,
} from "./pages/PublicationsPages";
import {
  AdvisoryPanelPage,
  FacultyFellowPage,
  FounderPage,
  MemberProfilePage,
  TeamPage,
} from "./pages/PeoplePages";
import {
  EventsPage,
  GalleryPage,
  NewsPage,
} from "./pages/MediaPages";
import { ContactPage, JoinPage } from "./pages/JoinContactPages";
import LoginPage from "./pages/LoginPage";
import PortalPage from "./pages/PortalPage";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      {/* Standalone Portal & ERP-style Sign-In Routes (no public header/footer clutter) */}
      <Route path="/signin" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<LoginPage />} />
      <Route path="/portal" element={<PortalPage />} />

      {/* Public Research Lab Routes */}
      <Route
        path="*"
        element={
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />

              {/* About & Governance (AIRIL + CIKI) */}
              <Route path="/about" element={<AboutPage />} />
              <Route path="/about/vision-mission" element={<VisionMissionPage />} />
              <Route path="/about/message" element={<MessagesPage />} />
              <Route path="/about/hr" element={<HrPage />} />
              <Route path="/administration" element={<AdministrationPage />} />
              <Route path="/about/ethics-committee" element={<EthicsCommitteePage />} />
              <Route path="/policies" element={<PoliciesPage />} />

              {/* Research & Relational Departments (AIRIL + CIKI) */}
              <Route path="/research" element={<ResearchOverviewPage />} />
              <Route path="/research/departments" element={<DepartmentsDirectoryPage />} />
              <Route path="/research/:slug" element={<DepartmentDetailPage />} />
              <Route path="/research/:slug/researchers" element={<DepartmentDetailPage />} />
              <Route path="/research/:slug/research" element={<DepartmentDetailPage />} />

              {/* Publications & Achievements */}
              <Route path="/publications" element={<PublicationsPage />} />
              <Route path="/publications/:slug" element={<PublicationDetailPage />} />
              <Route path="/achievements" element={<PublicationsPage />} />
              <Route path="/achievements/:slug" element={<PublicationDetailPage />} />

              {/* People, Team, Faculty Fellow & Advisory Board */}
              <Route path="/founder" element={<FounderPage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/team/:slug" element={<MemberProfilePage />} />
              <Route path="/members" element={<TeamPage />} />
              <Route path="/members/:slug" element={<MemberProfilePage />} />
              <Route path="/advisory-board" element={<AdvisoryPanelPage />} />
              <Route path="/advisory-panel" element={<AdvisoryPanelPage />} />
              <Route path="/faculty-fellow" element={<FacultyFellowPage />} />
              <Route path="/faculty-fellows" element={<FacultyFellowPage />} />

              {/* News, Events & Gallery */}
              <Route path="/news" element={<NewsPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/gallery" element={<GalleryPage />} />

              {/* Join / Recruitment & Contact */}
              <Route path="/join" element={<JoinPage />} />
              <Route path="/join/:slug" element={<JoinPage />} />
              <Route path="/open-positions" element={<JoinPage />} />
              <Route path="/recruitment" element={<JoinPage />} />
              <Route path="/recruitment/:slug" element={<JoinPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        }
      />
    </Routes>
  );
}
