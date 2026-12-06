import TicketPassCard from "@/components/events/TicketPassCard";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";
import { Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  async function getRegistrations() {
    setIsLoading(true);
    try {
      const { data } = await api.get("/api/dummy/registrations/my");
      setRegistrations(data);
    } catch (error) {}
    setIsLoading(false);
  }

  useEffect(() => {
    getRegistrations();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-24">
      {/* Page Header */}
      <div className="space-y-2 border-b border-[#EBE8DF] pb-6">
        <h1 className="text-3xl font-extrabold text-[#111] tracking-tight">
          My Tickets & Digital Passes
        </h1>
        <p className="text-sm text-stone-600">
          Access your confirmed passes, digital QR codes, and event check-in
          details.
        </p>
      </div>

      <div className="space-y-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-3xl bg-stone-200 animate-pulse"
              />
            ))}
          </div>
        ) : registrations.length > 0 ? (
          registrations.map((ticket) => (
            <TicketPassCard ticket={ticket} key={ticket._id || ticket.id} />
          ))
        ) : (
          <div className="bg-white rounded-3xl border border-[#EBE8DF] p-12 text-center max-w-lg mx-auto space-y-4 shadow-subtle">
            <div className="w-14 h-14 bg-orange-50 text-[#E65100] rounded-2xl flex items-center justify-center mx-auto border border-orange-100">
              <Ticket className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-stone-900">
                No active event passes
              </h3>
              <p className="text-xs text-stone-500"> 
                You haven't registered for any upcoming conclaves yet. Explore
                our curated calendar!
              </p>
            </div>
            <Link to="/explore">
              <Button variant="primary" size="sm">
                Explore Gatherings
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}