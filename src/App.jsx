import "./App.css";

import Login from "./components/auth/LoginSignUpPage";

import Dashboard from "./components/Dashboard/Dashboard";
import Home from "./components/Home/home";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Nvbar from "./components/Navbar/Nvbar";
import AdminPanel from "./components/Account/AccountPanel";

import RolesPage from "./components/roles/Assignment";
import ActiveUsersPage from "./components/users/ActiveUser";
import AgentsPage from "./components/Dashboard/Agents/Agent";
// import SearchBar from "./components/Agent-cico/food/FoodAgent";
import RoomAssistant from "./components/Agent-cico/Room/RoomAgent";
import RecentBookings from "./components/Booking/RecentBookings";
import FoodAssistant from "./components/Agent-cico/food/FoodAgent";
import AddModifyBookings from "./components/Booking/Add_Modify-Booking";
import StartScreen from "./components/Document Verification/FaceScan/StartScreen";
import AI_FaceScanning from "./components/Document Verification/FaceScan/ScanningScreen";
import SuccessScreen from "./components/Document Verification/FaceScan/SuccessScreen";
import PreVerificationStatus from "./components/Document Verification/Verified Documents/PreVerificationStatus";
import LivePhotoCapture from "./components/Document Verification/Verified Documents/LivePhotoCapture";
import POADocumentUpload from "./components/Document Verification/Verified Documents/POADocumentUpload";
import AuthorityVerification from "./components/Document Verification/Verified Documents/AuthorityVerification";
import SelfDeclaration from "./components/Document Verification/Verified Documents/SelfDeclaration";
import { AuthProvider } from "./components/auth/AuthContext";
import POIDocumentUpload from "./components/Document Verification/Verified Documents/POIDocumentUpload";
import ProtectedRoute from "./components/auth/ProtectedRout";
import HotelRegistrationForm from "./components/hotels/HotelRegistrationForm";
import ChefOrders from "./components/Agent-cico/food/ChefOrders";

function AppContent() {
  const location = useLocation();

  const hideNavbar = location.pathname === "/auth" || location.pathname === "/";

  return (
    <>
      {!hideNavbar && <Nvbar />}
      <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/auth" element={<Login />} />
  <Route path="/active" element={<ProtectedRoute><ActiveUsersPage /></ProtectedRoute>} />
  <Route path="/agents" element={<ProtectedRoute><AgentsPage /></ProtectedRoute>} />
  <Route path="/roles/assignments" element={<ProtectedRoute><RolesPage /></ProtectedRoute>} />
  <Route path="/room-service/requests" element={<ProtectedRoute><RoomAssistant /></ProtectedRoute>} />
  <Route path="/upload" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
  <Route path="/account" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
  <Route path="/bookings/recent" element={<ProtectedRoute><RecentBookings /></ProtectedRoute>} />
  <Route path="/bookings/manage" element={<ProtectedRoute><AddModifyBookings /></ProtectedRoute>} />
  <Route path="/kitchen/menu" element={<ProtectedRoute><FoodAssistant /></ProtectedRoute>} />
  <Route path="/documents/faceverification" element={<ProtectedRoute><StartScreen /></ProtectedRoute>} />
  <Route path="/scan" element={<ProtectedRoute><AI_FaceScanning /></ProtectedRoute>} />
  <Route path="/success" element={<ProtectedRoute><SuccessScreen /></ProtectedRoute>} />
  <Route path="/documents/verify" element={<ProtectedRoute><PreVerificationStatus /></ProtectedRoute>} />
  <Route path="/live-photo-capture" element={<ProtectedRoute><LivePhotoCapture /></ProtectedRoute>} />
  <Route path="/nextstep" element={<ProtectedRoute><POADocumentUpload /></ProtectedRoute>} />
  <Route path="/authority-verification" element={<ProtectedRoute><AuthorityVerification /></ProtectedRoute>} />
  <Route path="/self-declaration" element={<ProtectedRoute><SelfDeclaration /></ProtectedRoute>} />
  <Route path="/POI" element={<ProtectedRoute><POIDocumentUpload /></ProtectedRoute>} />
  <Route path="/hotels/hotel-registration" element={<ProtectedRoute><HotelRegistrationForm /></ProtectedRoute>} />
  <Route path="/kitchen/chef" element={<ChefOrders />} />
</Routes>

    </>
  );
}

function App() {
  return (
   
    <BrowserRouter>
     <AuthProvider>
      <AppContent />
      </AuthProvider>
    </BrowserRouter>
    
  );
}

export default App;
