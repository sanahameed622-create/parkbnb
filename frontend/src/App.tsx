import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AIAssistantDrawer } from './components/ai/AIAssistantDrawer';
import { FloatingAIWidget } from './components/ai/FloatingAIWidget';

// Pages
import { HomePage } from './pages/public/HomePage';
import { SearchPage } from './pages/public/SearchPage';
import { ListingDetailPage } from './pages/public/ListingDetailPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { GuestDashboardPage } from './pages/guest/GuestDashboardPage';
import { HostDashboardPage } from './pages/host/HostDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

// Services & Mock Fallbacks
import { MOCK_BOOKINGS, MOCK_SPACES } from './data/mockSpaces';
import { Booking, ParkingSpace } from './types';
import { api } from './services/api';

export const App: React.FC = () => {
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [allBookings, setAllBookings] = useState<Booking[]>(MOCK_BOOKINGS);
  const [allSpaces, setAllSpaces] = useState<ParkingSpace[]>(MOCK_SPACES);

  useEffect(() => {
    // Load active spaces from database
    api.spaces.search()
      .then((data) => {
        if (data.length > 0) setAllSpaces(data);
      })
      .catch((err) => console.warn('App spaces load error:', err));

    // Load user bookings from database
    api.bookings.getMyBookings()
      .then((data) => {
        if (data.length > 0) setAllBookings(data);
      })
      .catch((err) => console.warn('App bookings load error:', err));
  }, []);

  const handleNewBooking = (newBooking: Booking) => {
    setAllBookings(prev => [newBooking, ...prev]);
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await api.bookings.cancel(bookingId);
    } catch (err) {
      console.warn('API cancel error:', err);
    }
    setAllBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return { ...b, status: 'CANCELLED' };
      }
      return b;
    }));
  };

  const handleAddNewSpace = (newSpace: ParkingSpace) => {
    setAllSpaces(prev => [newSpace, ...prev]);
  };

  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-parkbnb-cloud text-parkbnb-navy">
          
          {/* Universal Header Navbar */}
          <Navbar onOpenAI={() => setIsAIOpen(true)} />

          {/* Core Routes */}
          <main className="flex-1">
            <Routes>
              <Route 
                path="/" 
                element={<HomePage onOpenAI={() => setIsAIOpen(true)} onNewBooking={handleNewBooking} />} 
              />
              <Route 
                path="/search" 
                element={<SearchPage onNewBooking={handleNewBooking} />} 
              />
              <Route 
                path="/spaces/:id" 
                element={<ListingDetailPage onNewBooking={handleNewBooking} />} 
              />
              <Route 
                path="/how-it-works" 
                element={<HowItWorksPage />} 
              />
              <Route 
                path="/login" 
                element={<LoginPage />} 
              />
              <Route 
                path="/register" 
                element={<RegisterPage />} 
              />
              
              {/* Stakeholder Portals */}
              <Route 
                path="/guest" 
                element={<GuestDashboardPage bookings={allBookings} onCancelBooking={handleCancelBooking} />} 
              />
              <Route 
                path="/host" 
                element={<HostDashboardPage onAddNewSpace={handleAddNewSpace} />} 
              />
              <Route 
                path="/admin" 
                element={<AdminDashboardPage />} 
              />
            </Routes>
          </main>

          {/* Universal Footer */}
          <Footer />

          {/* Floating AI Parking Finder Widget (Always Available) */}
          <FloatingAIWidget onOpen={() => setIsAIOpen(true)} />

          {/* Slide-out Friendly AI Parking Concierge */}
          <AIAssistantDrawer 
            isOpen={isAIOpen} 
            onClose={() => setIsAIOpen(false)} 
          />

        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
