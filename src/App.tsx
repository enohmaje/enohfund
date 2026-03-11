import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { UserRoleProvider } from "@/hooks/useUserRole";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import { MobileRedirect } from "@/components/MobileRedirect";
import Home from "./pages/Home";
import ApplyBuilder from "./pages/ApplyBuilder";
import ApplyFunder from "./pages/ApplyFunder";
import ThankYou from "./pages/ThankYou";
import Talk from "./pages/Talk";
import Updates from "./pages/Updates";
import About from "./pages/About";
import Builders from "./pages/Builders";
import Auth from "./pages/Auth";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminBuilders from "./pages/admin/Builders";
import AdminFunders from "./pages/admin/Funders";
import NotFound from "./pages/NotFound";

// Mobile
import MobileLayout from "./components/mobile/MobileLayout";
import MobileHome from "./pages/mobile/MobileHome";
import MobileBuilders from "./pages/mobile/MobileBuilders";
import MobileUpdates from "./pages/mobile/MobileUpdates";
import MobileApply from "./pages/mobile/MobileApply";
import MobileProfile from "./pages/mobile/MobileProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <UserRoleProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <MobileRedirect />
            <Routes>
              {/* Desktop / Web routes */}
              <Route path="/" element={<Home />} />
              <Route path="/apply/builder" element={<ApplyBuilder />} />
              <Route path="/apply/funder" element={<ApplyFunder />} />
              <Route path="/thank-you" element={<ThankYou />} />
              <Route path="/talk" element={<Talk />} />
              <Route path="/updates" element={<Updates />} />
              <Route path="/about" element={<About />} />
              <Route path="/builders" element={<Builders />} />
              <Route path="/auth" element={<Auth />} />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/builders"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminBuilders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/funders"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminFunders />
                  </ProtectedRoute>
                }
              />

              {/* Mobile Routes */}
              <Route path="/m" element={<MobileLayout />}>
                <Route index element={<MobileHome />} />
                <Route path="builders" element={<MobileBuilders />} />
                <Route path="updates" element={<MobileUpdates />} />
                <Route path="apply" element={<MobileApply />} />
                <Route path="profile" element={<MobileProfile />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </UserRoleProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
