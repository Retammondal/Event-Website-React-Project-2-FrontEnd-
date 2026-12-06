import EventCard from '@/components/events/EventCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import api from '@/lib/axios';
import { format } from 'date-fns';
import { Bookmark, Building, Calendar, Compass, Edit3, Mail, MapPin, Pencil, Phone, PlusCircle, Share, Share2, Shield, ShieldCheck, Sparkles, SquareLetterPOffIcon, Star, Ticket, Tickets } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import QRCode from "react-qr-code";
import TicketPassCard from '@/components/events/TicketPassCard';
import EditProfileForm from '@/components/profile/EditProfileForm';

export default function ProfilePage() {
    const [profileData, setProfileData] = useState(null);
    const [isLoading, setIsLoading] = useState(true)
    const bookmarks = useSelector((state) => state.favorites.items)
    const [events, setEvents] = useState([])
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        hasMore: false
    })
    const [registration, setRegistration] = useState([])
    const [tab, setTab] = useState("hosted")            // By Default 'hosted' will be shown in tab
    // Other Values : "hosted" | "bookmark" | "ticket" | "edit"

    async function loadProfile() {
        setIsLoading(true)
        try {
            const { data } = await api.get("api/dummy/auth/me")
            setProfileData(data)
        } catch (error) {

        }
        setIsLoading(false)
    }
    async function getEvents() {
        try {
            const { data, pagination } = await api.get("api/dummy/events")            // why b/c here data coming like ;data: events list..., pagination: page details...
            setEvents(data)
            setPagination(pagination)
        } catch { }
    }
    async function getRegistration() {
        try {
            const { data } = await api.get("api/dummy/registrations/my")
            setRegistration(data)
        } catch (error) {

        }
    }


    useEffect(() => {
        loadProfile();
        getEvents();
        getRegistration();
    }, [])

    if (isLoading || !profileData) {                                        // What is this?
        // If api dont give any data...profileData will be null(initialization)
        // then also I am showing Loading animation (Later on will update)
        return (
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 animate-pulse">
                <div className="h-64 bg-stone-200/70 rounded-3xl" />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="h-32 bg-stone-200/70 rounded-2xl" />
                    <div className="h-32 bg-stone-200/70 rounded-2xl" />
                    <div className="h-32 bg-stone-200/70 rounded-2xl" />
                    <div className="h-32 bg-stone-200/70 rounded-2xl" />
                </div>
            </div>
        );
    }

    // * Always do this destructure after loading why?
    // If profileData is still null or undefined while the API request is loading, this will crash:
    // But what if inside name is not present (for which we use ?. optional chain) but there will no issue...
    // If profileData is not null or undefined but inside some properties not present => destructure will mark them undefined like optional chain
    const {
        name,
        email,
        avatar,
        city,
        bio,
        createdAt,
        organization,
        organizerRating,
        _id,
        phone,
        role,
        totalOrganizerReviews,
    } = profileData;

    const tabButtons = [
        { id: "hosted", title: "Hosted Gatherings", total: pagination.total, Icon: Calendar },              // ? Why the Icon name is taken as Capital?
        // b/c later on we will render that as a Component
        // without Capital it will not work
        { id: "bookmark", title: "Saved Collections", total: bookmarks.length, Icon: Bookmark },
        { id: "ticket", title: "Tickets & Passes", total: registration.length, Icon: Ticket },
        { id: "edit", title: "Edit Profile", Icon: Edit3 },
    ]

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 pb-28">
            {/* Profile Hero Header Card */}
            <section className="relative bg-white rounded-3xl border border-[#EBE8DF] overflow-hidden shadow-subtle">
                {/* Decorative Editorial Banner */}
                <div className="h-44 sm:h-52 bg-linear-to-r from-stone-900 via-[#262522] to-[#E65100]/90 relative overflow-hidden">
                    <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#FAF9F5_1px,transparent_1px)] bg-size-[16px_16px]" />
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white text-[11px] font-medium border border-white/15 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" /> Verified Profile
                        </span>
                    </div>
                </div>

                {/* Profile Details Container */}
                <div className="px-6 sm:px-10 pb-8 pt-3 relative">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 -mt-16 sm:-mt-20">
                        {/* Avatar & Identifiers */}
                        <div className="flex flex-col lg:flex-row items-start lg:items-end gap-5">
                            <div className="relative">
                                <img
                                    src={avatar}
                                    alt={name}
                                    className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl object-cover border-4 border-white shadow-float bg-[#FAF9F5]"
                                />
                                <span className="absolute bottom-2 right-2 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white ring-2 ring-emerald-400/20" />
                            </div>

                            <div className="space-y-1.5 pb-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111] tracking-tight">
                                        {name}
                                    </h1>
                                    <Badge
                                        className={"select-none"}
                                        variant={role === "admin" ? "amber" : "forest"}
                                    >
                                        {role === "admin" ? (
                                            <>
                                                <ShieldCheck className="w-3.5 h-3.5 mr-2" /> Admin Moderator
                                            </>
                                        ) : (
                                            "Community Organizer"
                                        )}
                                    </Badge>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-stone-500 flex-wrap">
                                    <span className="flex items-center gap-1 text-stone-700 font-medium">
                                        <Building className='w-3.5 h-3.5' /> {organization}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <MapPin className='w-3.5 h-3.5' /> {city}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Calendar /> Member since {format(new Date(createdAt), "MMM yyyy")}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <button
                                type="button"
                                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 border border-[#DDD9CE] bg-white hover:bg-stone-50 text-stone-700"
                            >
                                <Share2 className='h-3.5 w-3.5' />
                                <span>Share</span>
                            </button>

                            <button
                                type="button"
                                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#E65100] text-white hover:bg-[#D84315] shadow-sm"
                            >
                                <Edit3 className='h-3.5 w-3.5' />
                                <span>Edit Profile</span>
                            </button>
                        </div>
                    </div>

                    {/* Bio Section */}
                    <div className="mt-6 pt-6 border-t border-[#F2EFE8] max-w-3xl">
                        <p className="text-sm text-stone-700 leading-relaxed font-normal">
                            {bio}
                        </p>

                        <div className="mt-4 flex items-center gap-6 text-xs text-stone-500 flex-wrap">
                            <span className="flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5" />
                                <span className="font-mono">{email}</span>
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5" />
                                <span>{phone}</span>
                            </span>
                            <Badge size={"md"} variant={"amber"} className={"flex items-center gap-1 font-semibold"}>
                                <Star className="fill-amber-500 w-3.5 h-3.5 text-amber-500" />
                                <span>{organizerRating} Organizer Rating</span>
                                <span className="text-stone-400 font-normal">({totalOrganizerReviews} reviews)</span>

                            </Badge>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Counter Bar */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                <div className="bg-white rounded-2xl border border-[#EBE8DF] p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#E65100] flex items-center justify-center shrink-0 border border-orange-100 text-xl">
                        <Calendar />
                    </div>
                    <div>
                        <p className="text-2xl font-extrabold text-[#111]">{pagination.total}</p>
                        <p className="text-xs text-stone-500 font-medium">Gatherings Hosted</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#EBE8DF] p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-100 text-xl">
                        <Bookmark />
                    </div>
                    <div>
                        <p className="text-2xl font-extrabold text-[#111]">{bookmarks.length}</p>
                        <p className="text-xs text-stone-500 font-medium">Saved Bookmarks</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#EBE8DF] p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100 text-xl">
                        <Tickets />
                    </div>
                    <div>
                        <p className="text-2xl font-extrabold text-[#111]">{registration.length}</p>
                        <p className="text-xs text-stone-500 font-medium">Digital Passes</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#EBE8DF] p-5 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0 border border-sky-100 text-xl">
                        <ShieldCheck />
                    </div>
                    <div>
                        <p className="text-2xl font-extrabold text-[#111]">100%</p>
                        <p className="text-xs text-stone-500 font-medium">Verified Profile</p>
                    </div>
                </div>
            </section>

            {/* Tabs Navigation */}
            <section className="space-y-6">
                <div className="flex items-center gap-2 border-b border-[#EBE8DF] pb-2 overflow-x-auto no-scrollbar">
                    {
                        tabButtons.map(({ id, Icon, title, total }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => setTab(id)}
                                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 shadow-xs ${id === tab
                                    ? "bg-stone-900 text-white shadow-xs"
                                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                                    }`}
                            >
                                <Icon className='w-3.5 h-3.5' />
                                <span>{title}</span>
                                {total && (                                                 // if total is 0 or not present this will not shown
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-200 text-stone-700 ${id === tab ? "text-white bg-white/20 " : "bg-stone-200 "}`}
                                    >
                                        {total}
                                    </span>
                                )}
                            </button>
                        ))
                    }


                    <button
                        type="button"
                        className="px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 ml-auto text-stone-500 hover:text-[#E65100] hover:bg-orange-50"
                    >
                        <span>👥</span>
                        <span>Switch Persona</span>
                    </button>
                </div>

                {/* Tab Content: Hosted Gatherings */}
                {tab === 'hosted' && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-stone-900">
                                    Gatherings Curated by {name}
                                </h3>
                                <p className="text-xs text-stone-500">
                                    Exclusive conclaves, conferences, and intimate showcases.
                                </p>
                            </div>

                            <Link to="/create-event">
                                <button
                                    type="button"
                                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#E65100] text-white hover:bg-[#D84315] shadow-sm"
                                >
                                    <PlusCircle className="w-3.5 h-3.5" />
                                    <span>Host New Event</span>
                                </button>
                            </Link>
                        </div>

                        {events.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {events.map((e) => (
                                    <EventCard key={e.id || e._id} event={e} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-3xl border border-[#EBE8DF] p-12 text-center max-w-lg mx-auto space-y-4 shadow-subtle">
                                <div className="w-14 h-14 bg-stone-100 text-stone-500 rounded-2xl flex items-center justify-center mx-auto">
                                    <Calendar className="w-7 h-7" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-base text-stone-900">
                                        No hosted gatherings yet
                                    </h4>
                                    <p className="text-xs text-stone-500">
                                        {true                                       // Will apply this Condition later on (If it's your own Profile Or not...)
                                            ? "Publish your first curated retreat, summit, or cultural showcase to the EventSphere community."
                                            : "This organizer has not published active public gatherings at the moment."}
                                    </p>
                                </div>
                                {true && (                                          // Will apply this Condition later on (If it's your own Profile Or not...)
                                    <Link to="/create-event">
                                        <Button variant="primary" size="sm">
                                            Host an Event
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>

                )}

                {tab === 'bookmark' && (
                    <div className="space-y-6">
                        <div>
                            <h3 className="text-lg font-bold text-stone-900">
                                Saved Bookmarks
                            </h3>
                            <p className="text-xs text-stone-500">
                                Curated events bookmarked to revisit or reserve later.
                            </p>
                        </div>

                        {bookmarks.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {bookmarks.map((e) => (
                                    <EventCard key={e.id || e._id} event={e} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-3xl border border-[#EBE8DF] p-12 text-center max-w-lg mx-auto space-y-4 shadow-subtle">
                                <div className="w-14 h-14 bg-orange-50 text-[#E65100] rounded-2xl flex items-center justify-center mx-auto border border-orange-100">
                                    <Bookmark className="w-7 h-7" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-base text-stone-900">
                                        No saved gatherings
                                    </h4>
                                    <p className="text-xs text-stone-500">
                                        Bookmark summits, acoustic sessions, and hackathons across
                                        India to view them here.
                                    </p>
                                </div>
                                <Link to="/explore">
                                    <Button variant="primary" size="sm">
                                        Discover Gatherings
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                {tab === "ticket" && (
                    <div className="space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-stone-900">
                                    Active Passes & Reservations
                                </h3>
                                <p className="text-xs text-stone-500">
                                    Verified digital check-in passes for upcoming gatherings.
                                </p>
                            </div>
                            <Link to="/explore">
                                <Button variant="outline" size="sm" className="gap-2">
                                    <Compass className="w-4 h-4" />
                                    <span>Browse More Events</span>
                                </Button>
                            </Link>
                        </div>

                        {registration.length > 0 ? (
                            registration.map((ticket) => <TicketPassCard key={ticket._id || ticket.id} ticket={ticket} />)
                        ) : (
                            <div className="bg-white rounded-3xl border border-[#EBE8DF] p-12 text-center max-w-lg mx-auto space-y-4 shadow-subtle">
                                <div className="w-14 h-14 bg-orange-50 text-[#E65100] rounded-2xl flex items-center justify-center mx-auto border border-orange-100">
                                    <Ticket className="w-7 h-7" />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="font-bold text-base text-stone-900">
                                        No active event passes
                                    </h4>
                                    <p className="text-xs text-stone-500">
                                        You haven't registered for any upcoming conclaves yet.
                                        Explore our curated calendar!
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
                )}



                {tab === 'edit' && (
                    <EditProfileForm/>
                )}

            </section>
        </div>
    );
}