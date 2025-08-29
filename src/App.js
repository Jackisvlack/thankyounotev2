import './index.css';
import React, {useState} from 'react';
import { Switch, Route, Navigate, useLocation } from 'react-router-dom';

import NavBar from './components/NavBar';
import Footer from './components/Footer';
import Landing from './pages/Landing';
import Features from './pages/Features';
import Contact from './pages/Contact';
import Pricing from './pages/Pricing';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Protected from './layouts/Protected';
import CreateTemplate from './pages/CreateTemplate';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-sand">
      <NavBar />
        <main className="flex-1">
          <Switch>
            <Route path="/" component={Landing} exact/>
            <Route path="/features" component={Features} exact/>
            <Route path="/contact" component={Contact} exact/>
            <Route path="/pricing" component={Pricing} exact/>
            <Route path="/register" component={Register} exact/>
            <Route path="/login" component={Login} exact/>
            <Protected>
              <Route path="/thankyounote" component={Dashboard} exact/>
              <Route path="/thankyounote/create" component={CreateTemplate} exact/>
            </Protected>
          </Switch>
        </main>
      <Footer />
    </div>
  );
}

export default App;
