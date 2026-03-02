import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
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
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
