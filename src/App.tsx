import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ApplyBuilder from "./pages/ApplyBuilder";
import ApplyFunder from "./pages/ApplyFunder";
import ThankYou from "./pages/ThankYou";
import Talk from "./pages/Talk";
import Updates from "./pages/Updates";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
