import { Routes, Route, useLocation } from "react-router-dom"
import { Home } from "./pages/Home"
import { About } from "./pages/About"
import { Signin } from "./pages/Signin"
import { Profile } from "./pages/Profile"
import { SignUp } from "./pages/SignUp"
import { Header } from "./components/Header"
import PrivateRoute from "./components/PrivateRoute"
import { CreateListing } from "./pages/CreateListing"
import { MyListings } from "./pages/MyListings"
import { EditListing } from "./pages/EditListing"
import { Listing } from "./pages/Listing"
import { Search } from "./pages/Search"
import { Contact } from "./pages/Contact"
import { Favorites } from "./pages/Favorites"
import MyApplications from "./pages/MyApplications"
import TenantDashboard from "./pages/dashboards/TenantDashboard"
import LandlordDashboard from "./pages/dashboards/LandlordDashboard"
import AdminDashboard from "./pages/dashboards/AdminDashboard"
import RoleBasedRedirect from "./components/RoleBasedRedirect"
import { Footer } from "./components/Footer"
import { useEffect, useState } from 'react';
import ScrollToTop from "./components/ScrollToTop"
import ErrorBoundary from './components/ErrorBoundary';
import { useDispatch, useSelector } from 'react-redux';
import { validateSession, selectAuthInitialized, authInitialized } from './redux/user/userSlice';
import { initializeApi } from './config/api';
import LoadingOverlay from './components/LoadingOverlay';

const App = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const isAuthInitialized = useSelector(selectAuthInitialized);
  const [isLoading, setIsLoading] = useState(true);
  
  // Initialize API and authentication
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize API with CSRF token
        await initializeApi();
        
        // Validate the user session
        const result = await dispatch(validateSession());
        if (validateSession.rejected.match(result)) {
          console.log('Session validation failed, user will need to sign in again');
        }
      } catch (error) {
        console.warn('App initialization error:', error);
      } finally {
        // Mark auth as initialized even if it failed
        dispatch(authInitialized());
        setIsLoading(false);
      }
    };
    
    initializeApp();
  }, [dispatch]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Add page titles based on routes
  useEffect(() => {
    const titles = {
      '/': 'Epic Real Estate | Home',
      '/search': 'Search Properties | Epic Real Estate',
      '/about': 'About Us | Epic Real Estate',
      '/contact': 'Contact Us | Epic Real Estate',
      '/profile': 'My Profile | Epic Real Estate',
      '/favorites': 'My Favorites | Epic Real Estate',
      '/signin': 'Sign In | Epic Real Estate',
      '/sign-in': 'Sign In | Epic Real Estate',
      '/signup': 'Sign Up | Epic Real Estate',
      '/sign-up': 'Sign Up | Epic Real Estate',
    };

    document.title = titles[location.pathname] || 'Epic Real Estate';
  }, [location.pathname]);

  // Show loading screen until auth is initialized
  if (!isAuthInitialized || isLoading) {
    return <LoadingOverlay text="Loading application..." />;
  }

  return (
    <ErrorBoundary>
      <ScrollToTop/>
      <div className="min-h-screen flex flex-col max-w-full overflow-x-hidden">
        <Header/>
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<ErrorBoundary><Home /></ErrorBoundary>} />
            <Route path="/home" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Signin />} />
            <Route path="/signin" element={<Signin />} />
            <Route path="/sign-in" element={<Signin />} />
            <Route path = '/listing/:listingId' element={<ErrorBoundary><Listing /></ErrorBoundary>} />
            <Route element={<PrivateRoute />} >
              <Route path="/profile" element={<Profile />} />
              <Route path = "/create-listing" element={<CreateListing />} />
              <Route path = "/my-listings" element={<MyListings/>} />
              <Route path = "/my-applications" element={<MyApplications/>} />
              <Route path = "/edit-listing/:id" element={<EditListing />} />
              <Route path = "/favorites" element={<Favorites />} />
              <Route path = "/dashboard" element={<RoleBasedRedirect />} />
              <Route path = "/dashboard/tenant" element={<TenantDashboard />} />
              <Route path = "/dashboard/landlord" element={<LandlordDashboard />} />
              <Route path = "/dashboard/admin" element={<AdminDashboard />} />
            </Route>
            <Route path="/signup" element={<SignUp />} />
            <Route path="/sign-up" element={<SignUp />} />
            <Route path="/search" element={<Search />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </main>
        <Footer/>
      </div>
    </ErrorBoundary>
  )
}

export default App
