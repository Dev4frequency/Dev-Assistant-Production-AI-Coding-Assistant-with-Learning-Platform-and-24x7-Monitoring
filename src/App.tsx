import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/context/AppContext";
import Protected from "@/components/Protected";
import ErrorBoundary from "@/components/ErrorBoundary";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Intro from "./pages/Intro";
import Assistant from "./pages/Assistant";
import Modules from "./pages/Modules";
import Learning from "./pages/Learning";
import Practice from "./pages/Practice";
import Assignment from "./pages/Assignment";
import IDE from "./pages/IDE";
import Dashboard from "./pages/Dashboard";
import Team from "./pages/Team";
import Admin from "./pages/Admin";
import Ranks from "./pages/Ranks";
import Interview from "./pages/Interview";
import FileViewer from "./pages/FileViewer";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner theme="dark" position="top-center" />
      <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/team" element={<Team />} />
            <Route path="/intro" element={<Protected><Intro /></Protected>} />
            <Route path="/assistant" element={<Protected><Assistant /></Protected>} />
            <Route path="/modules" element={<Protected><Modules /></Protected>} />
            <Route path="/modules/:id" element={<Protected><Learning /></Protected>} />
            <Route path="/practice/:id" element={<Protected><Practice /></Protected>} />
            <Route path="/assignment/:id" element={<Protected><Assignment /></Protected>} />
            <Route path="/ide/:id/:problemId" element={<Protected><IDE /></Protected>} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/admin" element={<Protected><Admin /></Protected>} />
            <Route path="/ranks" element={<Protected><Ranks /></Protected>} />
            <Route path="/interview" element={<Protected><Interview /></Protected>} />
            <Route path="/file/*" element={<Protected><FileViewer /></Protected>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
      </ErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
