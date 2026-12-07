import PageHeader from "../../components/common/PageHeader.jsx";
import BusinessChatbot from "../../components/chatbot/BusinessChatbot.jsx";

export const BusinessInsights = () => {
  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Business Insights"
        subtitle="Query financial performance, equipment profitability, utilization, and receivables in natural language"
      />

      <BusinessChatbot />
    </div>
  );
};

export default BusinessInsights;
