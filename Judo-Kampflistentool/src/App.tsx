import { Route, Router, Switch } from "wouter";
import "./App.css";
import AddPage from "./components/addPage/Addpage";
import CreateFights from "./components/createFights/CreateFights";
import Navigation from "./components/navigation/Navigation";

function App() {
  return (
    <Router>
      <div className="app">
        <Navigation />
        <main className="app-content">
          <Switch>
            <Route path="/" component={AddPage} />
            <Route path="/create-fights" component={CreateFights} />
          </Switch>
        </main>
      </div>
    </Router>
  );
}

export default App;
