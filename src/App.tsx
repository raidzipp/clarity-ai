import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import AppShell from "@/components/AppShell";
import Splash from "./pages/Splash";
import Welcome from "./pages/Welcome";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import ClearMyMind from "./pages/ClearMyMind";
import FeelSomething from "./pages/FeelSomething";
import History from "./pages/History";
import SessionDetail from "./pages/SessionDetail";
import Settings from "./pages/Settings";
import EditProfile from "./pages/EditProfile";
import PersonaPicker from "./pages/PersonaPicker";
import Insights from "./pages/Insights";
import TriggerDetail from "./pages/TriggerDetail";
import MentalReplay from "./pages/MentalReplay";
import AudioLibrary from "./pages/AudioLibrary";
import AudioPlayer from "./pages/AudioPlayer";
import QuickReset from "./pages/QuickReset";
import VoiceCompanion from "./pages/VoiceCompanion";
import MicroActions from "./pages/MicroActions";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner theme="light" richColors closeButton />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/splash" element={<Splash />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/auth" element={<Auth />} />
            <Route element={<ProtectedRoute requireOnboarded={false} />}>
              <Route path="/onboarding" element={<Onboarding />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/clear" element={<ClearMyMind />} />
                <Route path="/feel" element={<FeelSomething />} />
                <Route path="/history" element={<History />} />
                <Route path="/session/:id" element={<SessionDetail />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/profile/edit" element={<EditProfile />} />
                <Route path="/persona" element={<PersonaPicker />} />
                <Route path="/insights" element={<Insights />} />
                <Route path="/insights/trigger/:emotion" element={<TriggerDetail />} />
                <Route path="/replay" element={<MentalReplay />} />
                <Route path="/library" element={<AudioLibrary />} />
                <Route path="/audio/:id" element={<AudioPlayer />} />
                <Route path="/reset" element={<QuickReset />} />
                <Route path="/voice" element={<VoiceCompanion />} />
                <Route path="/actions" element={<MicroActions />} />
                <Route path="/notifications" element={<Notifications />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
