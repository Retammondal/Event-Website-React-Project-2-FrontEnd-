

import EventAnalyticsChart from "@/components/dashboard/EventAnalyticsChart";
import MyCreatedEventsList from "@/components/dashboard/MyCreatedEventsList";
import api from "@/lib/axios";
import { formatPrice } from "@/lib/utils";
import {
  Calendar,
  IndianRupee,
  PlusCircle,
  ShieldCheck,
  Ticket,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";


export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalAttendees: 0,
    estimatedRevenue: 0,
    pendingSubmissions: 0,
    hostRating: 0,
  });

  const role = "user";                                                // "user" | "admin"

  const isAdmin = role === "admin";                                   // If role = 'user' then True else False

  const [tab, setTab] = useState("analytics");                        // "analytics" | "events" | "admin"

  const [analytics, setAnalytics] = useState({
    "growthLabel": "Steady Period",
    "attendanceTrend": [],
    "categoryDistribution": []
  });
  const [createdEvents, setCreatedEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreatedEventLoading, setIsCreatedEventLoading] = useState(true);


  async function getStats() {
    try {
      const { data } = await api.get("/api/dummy/events/my/stats");
      setStats(data);
    } catch (error) { }
  }

  async function getAnalytics() {
    setIsLoading(true)
    try {
      const { data } = await api.get("/api/dummy/events/my/analytics")
      setAnalytics(data)
    } catch (error) {

    }
    setIsLoading(false)
  }

  async function getMyCreatedEvents() {
    setIsCreatedEventLoading(true)
    try {
      const { data } = await api.get("/api/dummy/events/my/created")
      setCreatedEvents(data)
    } catch (error) {
      
    }
    setIsCreatedEventLoading(false)
  }

  useEffect(() => {
    getStats();
    getAnalytics();
    getMyCreatedEvents();
  }, []);

  const tabButtons = [                            // First Two Buttons are visible to all
    // 'admin' button is only visible to Admin that's why taken the isVisible
    {
      id: "analytics",
      title: "Analytics & Insights",
      total: 0,
      isVisible: true,
    },
    {
      id: "events",
      title: "My Created Events",
      total: createdEvents.length,
      isVisible: true,
    },
    {
      id: "admin",
      title: "Admin Moderation Queue",
      total: 0,
      isVisible: isAdmin,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBE8DF] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-[#111] tracking-tight">
              Management Portal
            </h1>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#EBF3ED] text-[#245436] border border-[#CFE2D4] text-xs px-2.5 py-1 rounded-full font-medium">
              <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-emerald-500" />
              Organizer Workspace
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Welcome back,{" "}
            <strong className="text-stone-800">Rohit Verma</strong> • React
            India Guild
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/create-event"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium h-10 px-4 py-2 bg-[#E65100] text-white hover:bg-[#D84315] shadow-sm"
          >
            <PlusCircle className="w-4 h-4" /> Host New Event
          </Link>
          <Link
            to="/my-registrations"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium h-10 px-4 py-2 bg-[#F2F1EC] hover:bg-[#E7E5DC] text-[#222] border border-[#DDD9CE]"
          >
            <Ticket className="w-4 h-4" /> My Passes
          </Link>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-[#EBE8DF] p-5 shadow-subtle space-y-2">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Events Organized
            </span>
            <Calendar className="w-4 h-4 text-stone-500" />
          </div>
          <p className="text-2xl font-black text-stone-900">
            {stats.totalEvents}
          </p>
          <p className="text-[11px] text-stone-500">
            All summits, masterclasses & meets
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#EBE8DF] p-5 shadow-subtle space-y-2">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Attendees
            </span>
            <User className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-stone-900">
            {stats.totalAttendees}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold">
            Verified registrations
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-[#EBE8DF] p-5 shadow-subtle space-y-2">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Gross Booking Value
            </span>
            <IndianRupee className="text-[#E65100] w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-stone-900">
            {formatPrice(stats.estimatedRevenue)}
          </p>
          <p className="text-[11px] text-stone-500">Across ticketed passes</p>
        </div>

        <div className="bg-white rounded-3xl border border-[#EBE8DF] p-5 shadow-subtle space-y-2">
          <div className="flex items-center justify-between text-stone-400">
            <span className="text-xs font-bold uppercase tracking-wider">
              Host Rating
            </span>
            <ShieldCheck className="text-emerald-600 w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-stone-900">
            {stats.hostRating} / 5.0
          </p>
          <p className="text-[11px] text-stone-500">
            Verified attendee sentiment
          </p>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-2 border-b border-[#EBE8DF] pb-2">
        {tabButtons.map(
          ({ id, title, total, isVisible }) =>
            isVisible && (
              <button
                type="button"
                key={id}
                onClick={() => setTab(id)}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${tab === id
                  ? "bg-[#1a1a1a] text-white shadow-sm"
                  : "text-stone-600 hover:bg-stone-100"
                  }`}
              >
                {title} {total > 0 && `(${total})`}
              </button>
            ),
        )}
      </div>

      {/* Overview Analytics & Created Events Content */}
      {tab === 'analytics' && (
        <div className="space-y-8">
          {/* Analytics Charts */}
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
              <div className="lg:col-span-2 h-80 bg-stone-200/70 rounded-3xl" />
              <div className="h-80 bg-stone-200/70 rounded-3xl" />
            </div>
          ) : (
            <EventAnalyticsChart analytics={analytics} />
          )}
          <MyCreatedEventsList createdEvents={createdEvents} isCreatedEventLoading={isCreatedEventLoading}/>
        </div>
      )}

      {tab === "events" && (
        <div>
          {/* My Created Events Table/List */}
          <MyCreatedEventsList createdEvents={createdEvents} isCreatedEventLoading={isCreatedEventLoading}/>
        </div>
      )}
    </div>
  )
}



// ? Why the <ResponsiveContainer> need to use outside AreaChart?
// b/c we are wrapping inside a Block and to be flexible inside that Block; if you dont give we have to give separate size props inside Areachart separately