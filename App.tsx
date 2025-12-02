import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Watch from './pages/Watch';
import Studio from './pages/Studio';
import Search from './pages/Search';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/watch/:id" element={<Watch />} />
          <Route path="/results" element={<Search />} />
          <Route path="/studio" element={<Studio />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;