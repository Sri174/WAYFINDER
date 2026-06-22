import { BottomNav, TopNav } from "@/components/Layout";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/Home";
import Search from "@/pages/Search";
import MapPage from "@/pages/Map";
import Cart from "@/pages/Cart";
import Assistant from "@/pages/Assistant";
import Lists from "@/pages/Lists";
import ListDetail from "@/pages/ListDetail";
import Missions from "@/pages/Missions";
import MissionDetail from "@/pages/MissionDetail";
import Insights from "@/pages/Insights";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="dark min-h-[100dvh] bg-[#0a0a0f] text-foreground flex flex-col font-sans pb-24 selection:bg-cyan-500/30">
      <TopNav />
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col relative">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/search" component={Search} />
          <Route path="/map" component={MapPage} />
          <Route path="/cart" component={Cart} />
          <Route path="/assistant" component={Assistant} />
          <Route path="/lists" component={Lists} />
          <Route path="/lists/:id" component={ListDetail} />
          <Route path="/missions" component={Missions} />
          <Route path="/missions/:id" component={MissionDetail} />
          <Route path="/insights" component={Insights} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
