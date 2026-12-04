import Skeleton from '@/components/common/skeleton';
import EventCard from '@/components/events/EventCard';
import api from '@/lib/axios';
import { useInView } from 'react-intersection-observer';

import { useEffect, useRef, useState } from 'react';
import EventFilterBar from '@/components/events/EventFilterBar';
import { useEventFilters } from '@/hooks/useEventFilters';
import { Calendar, MapPin, Search, Tag, X } from 'lucide-react';

export default function ExplorePage() {

    const [events, setEvents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);                           // First Time Loading
    const [isLoadingMore, setIsLoadingMore] = useState(false);                  // Upcoming loadings in fetch
    const [pagination, setPagination] = useState({                              // Pagination Details (Current Page, Total Page, Has more page or not)
        page: 1,
        total: 0,
        hasMore: false
    })

    const { filters, apiQueryString, updateParams } = useEventFilters();
    const activeCity = filters.city;
    const activeCategory = filters.category;
    const activeStartDate = filters.startDate
    const activeEndDate = filters.endDate


    const activeRequestId = useRef(0);
    // ? Why dont we take useState, it updates quick where useState updates state after function run complete

    // Use object destructuring, so you don't need to remember the exact order
    const { ref: observerRef, inView } = useInView({
        // * inView triggers when it's come to viewport and when it's left
        threshold: 0.5                                         // * threshold = 0.5 means 50% dikhegi toh inView trigger hogi
    });

    // * Function to fetch all Events based on all Filters (Taken from Pagination)
    async function fetchEvents(page = 1, append = false) {
        const thisRequestId = ++activeRequestId.current;
        // What it Does?
        // For every run thisId = 1 (InnerScope); activeID += 1(Outerscope)
        // if thisId =1 but activeID > 1 that fetch will stop
        if (page === 1) {
            setIsLoading(true)
        } else {
            setIsLoadingMore(true)
        }

        let str = [`${apiQueryString()}`, `page=${page}`]
            .filter(Boolean)                                // Create a query string by combining apiQueryString() and page=${page}, 
            .join("&")                                      // remove any empty values, and join them with &
        // * filter(Boolean) is simply removing empty/falsy values before joining them.          

        try {
            if (thisRequestId !== activeRequestId.current) {
                return;
            }
            const { data: events, pagination } = await api.get(
                `/api/events?${str}`
            )

            // ? Why this step...when the first useEffect runs thisRequest = current = 1 ... run this function
            // ? next useEffect activerequest is 1 and this becomes 2...cancels this function
            if (append) {
                setEvents((prev) => [...prev, ...events])            // append means jo pahle se he rahne do..new wale niche add karon
            } else {
                setEvents(events);
            }
            setPagination(pagination)
        } catch (error) {

        }
        setIsLoading(false)
        setIsLoadingMore(false)
    }

    useEffect(() => {                                               // Fetch the Events only when there is change in filters...
        fetchEvents();                                              // Keep Filters in useMemo otherwise on every rerender this will run
    }, [filters])

    // ! Problem : On start of page both useEffect 01 and 02 will run? how to take only one value to use
    // SOlution : Race Condition

    useEffect(() => {
        if (inView && pagination.hasMore && !isLoading && !isLoadingMore) {
            let timer = setTimeout(() => {
                fetchEvents(pagination.page + 1, true)
            }, 200);
            return () => clearTimeout(timer);                   // clearing the timer...
        }
    }, [inView])

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-20">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111] tracking-tight">
                    Explore Curated Gatherings
                </h1>
                <p className="text-sm text-stone-600">
                    Discover summits, masterclasses, acoustic shows, and retreats across India
                </p>
            </div>

            {/* Filter and Search Bar */}
            <EventFilterBar />

            {/* Results Header with Active Filter Tags */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500 pt-2 border-b border-[#EBE8DF] pb-3">
                <div className="flex items-center gap-2 flex-wrap">
                    <span>
                        Showing <strong className="text-stone-800">{events.length}</strong>{" "}
                        {events.length > 0
                            ? `events of ${pagination.total}`
                            : "events"}
                    </span>

                    {
                        activeCity !== "All" && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#C2410C] border border-orange-200">
                                <MapPin className='w-3.5 h-3.5' />
                                <span>City: {activeCity}</span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        updateParams({ city: "" })
                                    }}
                                    type="button"
                                    className="hover:text-rose-700 ml-0.5 cursor-pointer"
                                    aria-label="Remove city filter"
                                >
                                    <X className='hover:text-rose-700 ml-0.5 cursor-pointer w-3.5 h-3.5' />
                                </button>
                            </span>
                        )
                    }
                    {
                        activeCategory && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800 border border-stone-200">
                                <Tag className="w-3.5 h-3.5 text-[#E65100]" />
                                <span>Category: {filters.category}</span>
                                <X
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        updateParams({ category: "" });
                                    }}
                                    className="hover:text-rose-700 ml-0.5 cursor-pointer w-3.5 h-3.5"
                                />
                            </span>
                        )
                    }
                    {
                        activeStartDate && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#C2410C] border border-orange-200">
                                <Calendar className="w-3.5 h-3.5 text-[#E65100]" />
                                <span>
                                    Dates: {activeStartDate}
                                    {activeStartDate !== activeEndDate ? ` to ${activeEndDate}` : ""}
                                </span>
                                <X
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        updateParams({ startDate: "", endDate: "" });
                                    }}
                                    className="hover:text-rose-700 ml-0.5 cursor-pointer w-3.5 h-3.5"
                                />
                            </span>
                        )
                    }


                </div>
            </div>

            {/* Events Grid */}
            <div className="space-y-10">
                {
                    isLoading
                        ? (
                            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
                                {[...Array(8)].map((_, i) => (
                                    <Skeleton key={i} />
                                ))}
                            </div>)
                        : events.length === 0 ? (
                            <div className="bg-white rounded-3xl border border-[#EBE8DF] p-12 text-center max-w-lg mx-auto space-y-4 shadow-subtle">
                                <div className="w-14 h-14 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto text-stone-400">
                                    <Search className="w-6 h-6" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-bold text-base text-stone-900">
                                        No events matched your criteria
                                    </h3>
                                    <p className="text-xs text-stone-500">
                                        Try adjusting your search terms, changing the city filter, or
                                        broadening the date range.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {
                                    events.map((e) => <EventCard key={e.id || e._id} event={e} />)
                                }
                            </div>
                        )}


                {/* Empty Div --> For API Call (Sentinal Element) */}
                <div ref={observerRef} className="py-6 flex justify-center ">
                    {isLoadingMore && (
                        <div className="flex items-center gap-2 text-xs text-stone-500">
                            <span className="w-4 h-4 border-2 border-[#E65100] border-t-transparent rounded-full animate-spin" />
                            <span>Unfolding more community gatherings...</span>
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
}