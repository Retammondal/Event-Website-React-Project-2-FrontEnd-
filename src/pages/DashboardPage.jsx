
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
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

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
    "growthLabel": "-100% vs prev month",
    "attendanceTrend": [],
    "categoryDistribution": []
  });
  const [createdEvents, setCreatedEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);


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
  }

  useEffect(() => {
    getStats();
    getAnalytics();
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-3xl border border-[#EBE8DF] p-6 shadow-subtle space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#F2EFE8]">
                <div>
                  <h3 className="font-bold text-sm text-stone-900">Community Engagement & Footfall</h3>
                  <p className="text-xs text-stone-500">Attendee registrations across the last 6 months</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                  {analytics.growthLabel}
                </span>
              </div>

              <div className="h-64 w-full flex flex-col justify-between pt-4">
                <ResponsiveContainer>
                  <AreaChart data={analytics.attendanceTrend}>
                    <XAxis dataKey={"month"} />
                    <YAxis />
                    <CartesianGrid />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderRadius: "12px",
                        border: "1px solid #EBE8DF",
                        boxShadow: "0 8px 16px -4px rgba(0,0,0,0.06)",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="attendees"
                      stroke="#8884d8"
                      activeDot={{ stroke: "#8884d8" }}
                      fillOpacity={0}
                    />

                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#EBE8DF] p-6 shadow-subtle space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-sm text-stone-900">Category Share</h3>
                <p className="text-xs text-stone-500">Event distribution by discipline</p>
              </div>

              <div className="h-44 w-full flex items-center justify-center">
                <svg viewBox="0 0 160 160" className="w-36 h-36 transform -rotate-90">
                  <circle cx="80" cy="80" r="58" fill="transparent" stroke="#E65100" strokeWidth="24" strokeDasharray="138 226" strokeDashoffset="0" />
                  <circle cx="80" cy="80" r="58" fill="transparent" stroke="#1E88E5" strokeWidth="24" strokeDasharray="87 277" strokeDashoffset="-138" />
                  <circle cx="80" cy="80" r="58" fill="transparent" stroke="#43A047" strokeWidth="24" strokeDasharray="65 299" strokeDashoffset="-225" />
                  <circle cx="80" cy="80" r="58" fill="transparent" stroke="#8E24AA" strokeWidth="24" strokeDasharray="44 320" strokeDashoffset="-290" />
                  <circle cx="80" cy="80" r="58" fill="transparent" stroke="#D81B60" strokeWidth="24" strokeDasharray="30 334" strokeDashoffset="-334" />
                </svg>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#F2EFE8]">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E65100]" />
                    <span className="text-stone-700 truncate max-w-[130px]">Technology & AI</span>
                  </div>
                  <span className="font-semibold text-stone-900">38%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1E88E5]" />
                    <span className="text-stone-700 truncate max-w-[130px]">Live Music</span>
                  </div>
                  <span className="font-semibold text-stone-900">24%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#43A047]" />
                    <span className="text-stone-700 truncate max-w-[130px]">Startups & VC</span>
                  </div>
                  <span className="font-semibold text-stone-900">18%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8E24AA]" />
                    <span className="text-stone-700 truncate max-w-[130px]">Fitness & Sports</span>
                  </div>
                  <span className="font-semibold text-stone-900">12%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D81B60]" />
                    <span className="text-stone-700 truncate max-w-[130px]">Arts & Culture</span>
                  </div>
                  <span className="font-semibold text-stone-900">8%</span>
                </div>
              </div>
            </div>
          </div>

          {/* My Created Events Table/List */}
          <div className="bg-white rounded-3xl border border-[#EBE8DF] shadow-subtle overflow-hidden space-y-4">
            <div className="p-6 border-b border-[#F2EFE8] flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-stone-900">Events You're Organizing</h3>
                <p className="text-xs text-stone-500">Manage submissions, capacity, and attendee check-ins</p>
              </div>
              <Link
                to="/create-event"
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#E65100] text-white hover:bg-[#D84315] shadow-sm"
              >
                <span>➕</span> Host New Event
              </Link>
            </div>

            <div className="divide-y divide-[#F2EFE8]">
              {/* Event 1 */}
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors">
                <div className="flex items-start gap-4">
                  <img
                    src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80"
                    alt="Next-Gen React & Server Components Summit"
                    className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-stone-200"
                  />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-stone-900 text-sm">
                        Next-Gen React & Server Components Summit
                      </h4>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#EBF3ED] text-[#245436] border border-[#CFE2D4] text-[11px] px-2 py-0.5 rounded-full font-medium tracking-tight">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-emerald-500" />
                        Live & Approved
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-stone-500">
                      <span className="flex items-center gap-1">
                        <span>📅</span> Sat, Nov 15, 2026
                      </span>
                      <span className="flex items-center gap-1">
                        <span>📍</span> Bengaluru (In-Person)
                      </span>
                      <span className="font-semibold text-stone-800">
                        ₹1,499
                      </span>
                    </div>

                    <div className="w-full max-w-xs pt-1">
                      <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                        <span>85 / 100 registered</span>
                        <span className="font-semibold">85%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#E65100] rounded-full transition-all"
                          style={{ width: '85%' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <Link
                    to="/events/next-gen-react-summit"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#F2F1EC] hover:bg-[#E7E5DC] text-[#222] border border-[#DDD9CE]"
                  >
                    <span>🔗</span> View
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                  >
                    <span>🗑️</span> Delete
                  </button>
                </div>
              </div>

              {/* Event 2 */}
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors">
                <div className="flex items-start gap-4">
                  <img
                    src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80"
                    alt="Acoustic Sunset Indie Showcase"
                    className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-stone-200"
                  />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-stone-900 text-sm">
                        Acoustic Sunset Indie Showcase
                      </h4>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#FEF7EC] text-[#9A5B00] border border-[#F9E2BA] text-[11px] px-2 py-0.5 rounded-full font-medium tracking-tight">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-amber-500" />
                        Under Admin Review
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-stone-500">
                      <span className="flex items-center gap-1">
                        <span>📅</span> Fri, Nov 22, 2026
                      </span>
                      <span className="flex items-center gap-1">
                        <span>📍</span> Mumbai (In-Person)
                      </span>
                      <span className="font-semibold text-stone-800">
                        ₹799
                      </span>
                    </div>

                    <div className="w-full max-w-xs pt-1">
                      <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                        <span>42 / 60 registered</span>
                        <span className="font-semibold">70%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#E65100] rounded-full transition-all"
                          style={{ width: '70%' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <Link
                    to="/events/acoustic-sunset-indie-showcase"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#F2F1EC] hover:bg-[#E7E5DC] text-[#222] border border-[#DDD9CE]"
                  >
                    <span>🔗</span> View
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                  >
                    <span>🗑️</span> Delete
                  </button>
                </div>
              </div>

              {/* Event 3 */}
              <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors">
                <div className="flex items-start gap-4">
                  <img
                    src="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=400&q=80"
                    alt="Founders & Angel Pitch Conclave"
                    className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-stone-200"
                  />
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-stone-900 text-sm">
                        Founders & Angel Pitch Conclave
                      </h4>
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap bg-[#EBF3ED] text-[#245436] border border-[#CFE2D4] text-[11px] px-2 py-0.5 rounded-full font-medium tracking-tight">
                        <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-emerald-500" />
                        Live & Approved
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-stone-500">
                      <span className="flex items-center gap-1">
                        <span>📅</span> Sat, Dec 05, 2026
                      </span>
                      <span className="flex items-center gap-1">
                        <span>📍</span> Delhi NCR (Hybrid)
                      </span>
                      <span className="font-semibold text-stone-800">
                        Free
                      </span>
                    </div>

                    <div className="w-full max-w-xs pt-1">
                      <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                        <span>140 / 150 registered</span>
                        <span className="font-semibold">93%</span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#E65100] rounded-full transition-all"
                          style={{ width: '93%' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-center">
                  <Link
                    to="/events/founders-angel-pitch-conclave"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#F2F1EC] hover:bg-[#E7E5DC] text-[#222] border border-[#DDD9CE]"
                  >
                    <span>🔗</span> View
                  </Link>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                  >
                    <span>🗑️</span> Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      )}
    </div>
  );
}