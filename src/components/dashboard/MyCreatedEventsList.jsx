import { formatEventDate, formatPrice } from '@/lib/utils';
import { Calendar, ExternalLink, MapPin, PlusCircle, Trash } from 'lucide-react';
import { Link } from 'react-router';

export default function MyCreatedEventsList({ createdEvents, isCreatedEventLoading }) {
    return (
        <div className="bg-white rounded-3xl border border-[#EBE8DF] shadow-subtle overflow-hidden space-y-4">
            {isCreatedEventLoading ? (
                <div className="bg-white rounded-3xl border border-[#EBE8DF] p-8 text-center text-xs text-stone-500">
                    Loading your organized events...
                </div>
            ) : (
                <>
                    <div className="p-6 border-b border-[#F2EFE8] flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-base text-stone-900">Events You're Organizing</h3>
                            <p className="text-xs text-stone-500">Manage submissions, capacity, and attendee check-ins</p>
                        </div>
                        <Link
                            to="/create-event"
                            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#E65100] text-white hover:bg-[#D84315] shadow-sm"
                        >
                            <PlusCircle className="w-3.5 h-3.5" /> Host New Event Host New Event
                        </Link>
                    </div>
                    {createdEvents.length === 0 ? (
                        <div className="p-12 text-center text-stone-500 space-y-3">
                            <Calendar className="w-10 h-10 text-stone-300 mx-auto" />
                            <p className="text-sm font-bold text-stone-800">
                                You haven't hosted any events yet
                            </p>
                            <p className="text-xs text-stone-400">
                                Create an in-person, online, or hybrid gathering for the
                                community!
                            </p>
                            <div className="pt-2">
                                <Link to="/create-event">
                                    <Button variant="primary" size="sm">
                                        Create Event Now
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="divide-y divide-[#F2EFE8]">
                            {/* Events */}
                            {
                                createdEvents.map((e) => (
                                    <div key={e.id || e._id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-stone-50/50 transition-colors">
                                        <div className="flex items-start gap-4">
                                            <img
                                                src={e.image}
                                                alt={e.slug}
                                                className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-stone-200"
                                            />
                                            <div className="space-y-1.5">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h4 className="font-bold text-stone-900 text-sm">
                                                        {e.title}
                                                    </h4>
                                                    <span className="inline-flex items-center gap-1.5 capitalize whitespace-nowrap bg-[#EBF3ED] text-[#245436] border border-[#CFE2D4] text-[11px] px-2 py-0.5 rounded-full font-medium tracking-tight">
                                                        <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-emerald-500 " />
                                                        {e.verificationStatus}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-4 text-xs text-stone-500">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3.5 h-3.5" /> {formatEventDate(e.startDate)}
                                                    </span>
                                                    <span className="flex items-center gap-1 capitalize">
                                                        <MapPin className="w-3.5 h-3.5" /> {e.city} ({e.format})
                                                    </span>
                                                    <span className="font-semibold text-stone-800">
                                                        {formatPrice(e.price)}
                                                    </span>
                                                </div>

                                                {/* Capacity progress bar */}
                                                <div className="w-full max-w-xs pt-1">
                                                    <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                                                        <span>{e.registeredCount} / {e.capacity} registered</span>
                                                        <span className="font-semibold">{Math.round((e.registeredCount * 100) / e.capacity)}%</span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-[#E65100] rounded-full transition-all"
                                                            style={{ width: `${Math.round((e.registeredCount * 100) / e.capacity)}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 self-end md:self-center">
                                            <Link
                                                to={`/events/${e.slug}`}
                                                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-[#F2F1EC] hover:bg-[#E7E5DC] text-[#222] border border-[#DDD9CE]"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5" /> View
                                            </Link>
                                            <button
                                                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-medium px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                                            >
                                                <Trash className="w-3.5 h-3.5" /> Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            }

                        </div>
                    )}
                </>
            )}
        </div >
    );
}