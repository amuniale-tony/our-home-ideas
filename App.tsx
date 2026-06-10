import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthorPrompt } from "@/components/AuthorPrompt";
import NotFound from "@/pages/not-found";
import Feed from "@/pages/Feed";
import NewPost from "@/pages/NewPost";
import PostDetail from "@/pages/PostDetail";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Feed} />
      <Route path="/new" component={NewPost} />
      <Route path="/post/:id" component={PostDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <TooltipProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AuthorPrompt />
        <Router />
      </WouterRouter>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
