import { format } from 'date-fns';
import { Calendar, MapPin, Trash } from 'lucide-react';
import QRCode from 'react-qr-code';
import { Link } from 'react-router';

export default function TicketPassCard({ ticket }) {
    const {
        ticketId,
        _id,
        ticketsCount,
        paymentStatus,
        status,
        totalAmount,
        qrCodeString,
        event: { city, slug, startDate, title, venue },                     // ? What is it --> Nested Destructuring
        attendeeDetails: { name },
    } = ticket;

    return (
        <div className="group relative bg-white rounded-3xl border border-[#E8E5DC] overflow-hidden shadow-subtle flex flex-col md:flex-row hover:border-[#D0CBC0] transition-all">
            {/* Left side ticket info */}
            <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C2410C] bg-orange-50 px-2.5 py-1 rounded-md border border-orange-100">
                            {ticketId}
                        </span>

                        <span className="capitalize inline-flex items-center gap-1.5 whitespace-nowrap bg-[#EBF3ED] text-[#245436] border border-[#CFE2D4] text-xs px-2.5 py-1 rounded-full font-medium">
                            <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-emerald-500 " />
                            {status}
                        </span>
                    </div>

                    <h3 className="text-xl font-bold text-stone-900 leading-snug">
                        <Link
                            to={`/events/${slug}`}
                            className="hover:text-[#E65100] transition-colors"
                        >
                            {title}
                        </Link>
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-stone-600 font-medium flex-wrap pt-1">
                        <span className="flex items-center gap-1.5 text-stone-800">
                            <Calendar className="w-3.5 h-3.5 text-[#E65100]" />
                            {format(new Date(startDate), "EE, MMM dd, yyyy")}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1.5 text-stone-800">
                            <MapPin className="w-3.5 h-3.5" />
                            {venue}, {city}
                        </span>
                    </div>
                </div>

                <div className="pt-3 border-t border-[#F2EFE8] flex items-center justify-between text-xs text-stone-500">
                    <div>
                        <p className="text-[10px] uppercase font-bold text-stone-400">
                            Attendee
                        </p>
                        <p className="font-semibold text-stone-900">
                            {name} ({ticketsCount} Pass)
                        </p>
                    </div>

                    <div>
                        <p className="text-[10px] uppercase font-bold text-stone-400 text-right">
                            Total
                        </p>
                        <p className="font-bold text-stone-900 text-right">
                            ₹{totalAmount}
                        </p>
                    </div>
                </div>
            </div>

            {/* Perforated ticket tear line */}
            <div className="hidden md:flex flex-col justify-between items-center py-2 px-1 relative">
                <div className="w-5 h-5 rounded-full bg-[#FAF9F5] -mt-5 -ml-2 border-b border-[#DDD9CE]" />
                <div className="w-px h-full border-r border-dashed border-[#DDD9CE]" />
                <div className="w-5 h-5 rounded-full bg-[#FAF9F5] -mb-5 -ml-2 border-t border-[#DDD9CE]" />
            </div>

            {/* Right side QR stub */}
            <div className="bg-[#FAF9F5] p-6 sm:p-7 md:w-64 border-t md:border-t-0 md:border-l border-[#EBE8DF] flex flex-col items-center justify-between text-center gap-4">
                <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                        Digital Pass
                    </p>
                    <div className="w-24 h-24 bg-white p-2 rounded-2xl border border-[#DDD9CE] shadow-sm flex items-center justify-center mx-auto text-4xl">
                        <QRCode value={qrCodeString} />
                    </div>
                    <p className="text-[10px] text-stone-400 font-mono">
                        Present at venue entrance
                    </p>
                </div>

                <button
                    type="button"
                    className="text-xs text-rose-600 hover:text-rose-800 hover:underline flex items-center gap-1 cursor-pointer"
                >
                    <Trash className="w-3.5 h-3.5" /> Cancel Booking
                </button>
            </div>
        </div>
    );
}