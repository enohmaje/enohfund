import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { UserRoleProvider } from "@/hooks/useUserRole";

// Mobile
import MobileLayout from "./components/mobile/MobileLayout";
import MobileHome from "./pages/mobile/MobileHome";
import MobileBuilders from "./pages/mobile/MobileBuilders";
import MobileBuilderProfile from "./pages/mobile/MobileBuilderProfile";
import MobileGrants from "./pages/mobile/MobileGrants";
import MobileUpdates from "./pages/mobile/MobileUpdates";
import MobileApply from "./pages/mobile/MobileApply";
import MobileProfile from "./pages/mobile/MobileProfile";
import MobileAuth from "./pages/mobile/MobileAuth";
import MobileScoreboard from "./pages/mobile/MobileScoreboard";
import MobileAIAssistant from "./pages/mobile/MobileAIAssistant";
import MobileFunderDashboard from "./pages/mobile/MobileFunderDashboard";
import MobileFunderOnboarding from "./pages/mobile/MobileFunderOnboarding";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <UserRoleProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Redirect root to mobile */}
              <Route path="/" element={<Navigate to="/m" replace />} />

              {/* Auth */}
              <Route path="/m/auth" element={<MobileAuth />} />

              {/* Mobile Routes */}
              <Route path="/m" element={<MobileLayout />}>
                <Route index element={<MobileHome />} />
                <Route path="builders" element={<MobileBuilders />} />
                <Route path="builders/:id" element={<MobileBuilderProfile />} />
                <Route path="grants" element={<MobileGrants />} />
                <Route path="updates" element={<MobileUpdates />} />
                <Route path="apply" element={<MobileApply />} />
                <Route path="profile" element={<MobileProfile />} />
                <Route path="scoreboard" element={<MobileScoreboard />} />
                <Route path="ai" element={<MobileAIAssistant />} />
                <Route path="portfolio" element={<MobileFunderDashboard />} />
                <Route path="funder-setup" element={<MobileFunderOnboarding />} />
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
