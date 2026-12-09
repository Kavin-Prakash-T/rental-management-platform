import Navbar from "../components/landing/Navbar.jsx";
import Footer from "../components/landing/Footer.jsx";
import ChatWidget from "../components/chatbot/ChatWidget.jsx";
import STATIC_BUSINESS_INFO from "../config/businessInfo.js";

export const PublicLayout = ({ business = STATIC_BUSINESS_INFO, children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-text-primary overflow-x-hidden">
      <Navbar business={business} />
      <main className="flex-1">{children}</main>
      <Footer business={business} />
      <ChatWidget business={business} />
    </div>
  );
};

export default PublicLayout;
