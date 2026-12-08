import Navbar from "../components/landing/Navbar.jsx";
import Footer from "../components/landing/Footer.jsx";
import ChatWidget from "../components/chatbot/ChatWidget.jsx";

export const PublicLayout = ({ business = null, children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white text-text-primary">
      <Navbar business={business} />
      <main className="flex-1">{children}</main>
      <Footer business={business} />
      <ChatWidget business={business} />
    </div>
  );
};

export default PublicLayout;
