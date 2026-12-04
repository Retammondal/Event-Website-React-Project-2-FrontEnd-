import { useDebounce } from "@/hooks/useDebounce";
import { useEventFilters } from "@/hooks/useEventFilters";
import axios from "axios";
import { ArrowDown, Calendar, Calendar1, ChevronDown, MapPin, RotateCcw, X } from "lucide-react";
import { DayPicker, formatWeekdayName } from "react-day-picker";
import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, addMonths, endOfMonth, format, isDate, isSaturday, nextSaturday, parseISO, startOfMonth } from "date-fns";

// ! Currently if i select in-person -- it calls the api and show --> but we need to make it url (website.com/explore&format=in-person)
// ? How to do that? --> update the url using URLSearchParams and useSearchParams

// ! Problem : We implemented the url things...but when we search with new params...api fetch and button will not work
// Solution : Button use in ActiveFormat which will get infor from search

const CITIES = [
    'All',
    'Bengaluru',
    'Mumbai',
    'Delhi NCR',
    'Pune',
    'Hyderabad',
    'Jaipur',
    'Goa',
    'Kolkata',
    'Ahmedabad',
    'Chennai',
    'Chandigarh',
];


// * Note :
// Tue Jan 19 2027 00:00:00 GMT+0530 (India Standard Time)  -----> 2026-12-10 (Backend API, Params Need such type Data)           ==> format(___, 'yyyy-mm-dd')
// Tue Jan 19 2027 00:00:00 GMT+0530 (India Standard Time) (Date Picker need such type Data)  <----- 2026-12-10                   ==> parseISO(___)
// * Both format & parseISO given by date-fns
export default function EventFilterBar() {
    const { updateParams, filters, hasActiveFilters, resetFilters } = useEventFilters();

    const [categories, setCategories] = useState([])                                // categories Data Loading from API
    const [isCategoriesLoading, setIsCategoriesLoading] = useState(true)

    const activeFormat = filters.format                                             // Current Active Data which is in Params 
    const activeEntry = String(filters.isPaid)                                      // (Filters is also taking data from Current Parameter)
    const activeCategory = filters.category
    const activeSorting = `${filters.sort}_${filters.order}`

    const [searchVal, setSearchVal] = useState(filters.search);                     // ? Why this Initial Value?
    // Whenever we will give Search Value to params --> directly show in search bar also
    const debouncedValue = useDebounce(searchVal)

    const isDebouncing = searchVal.trim() !== filters.search.trim()

    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)                 // By Default it will be closed
    const [calendarTab, setCalendarTab] = useState('dates')
    const [range, setRange] = useState({
        from: filters.startDate ? parseISO(filters.startDate) : undefined,                                         // range is giving to Date-Picker (Which need parse format)
        to: filters.endDate ? parseISO(filters.endDate) : undefined                                         // range is giving to Date-Picker (Which need parse format)
    })

    // ? Why this useEffect needed?
    // b/c when we update the params...range is not auto updating --> Now we can also remove 'clearFilterDates' function which was explicitly setting range
    useEffect(()=>{
        setRange({
            from: filters.startDate ? parseISO(filters.startDate) : undefined,                                         // range is giving to Date-Picker (Which need parse format)
            to: filters.endDate ? parseISO(filters.endDate) : undefined                                         // range is giving to Date-Picker (Which need parse format)
        })
    }, [filters.startDate, filters.endDate])

    const datePickerRef = useRef(null);
    const [isMobile, setIsMobile] = useState(false)

    // * This Function is to take Format Entries and Update in Params
    function handleFormatChange(format) {
        updateParams({ format: format })
    }
    // * This Function is to take isPaid Entries and Update in Params
    function handleEntry(entry) {
        updateParams({ isPaid: entry })
    }
    function handleCategories(entry) {
        updateParams({ category: entry })
    }
    function handleSearch(e) {
        // e.preventDefault()                                          // ? How only updating the search value to params directly calling the API?
        // updateParams({ search: searchVal.trim() })                  // Updating search value to params --> filters value updated --> useEffect API Call runs --> apiquerystring runs
    }

    function handleChangeCity(city) {
        updateParams({ city: city })
    }

    function handleSorting(e) {
        const [sort, order] = e.target.value.split("_")                 // e.target.value = startDate_asc ==> [startDate,asc]
        updateParams({ sort, order })
        // * Note : value is given from Backend and values will given in url and backend will handle that all
    }

    function clearSearch() {
        setSearchVal("");
    }
    /*
    ! Do we really need that? I don't think so...
    useEffect(() => {
        if (filters.search !== searchVal && filters.search === "") {
            setSearchVal("");
        }
    }, [filters.search]);
    */

    function handleRangeSelect(_, triggerDate) {
        if (!triggerDate) {                               // if TriggerDate is not valid 
            setRange({ from: undefined, to: undefined })
            updateParams({ startDate: null, endDate: null })
            return
        }
        console.log(triggerDate);                           // give the Date we clicked : Fri Jan 22 2027 00:00:00 GMT+0530
        console.log(new Date(triggerDate).getTime());       // give clicked Date Time only (in ms) : 1800556200000
        // setRange(range)

        let clickedTime = new Date(triggerDate).getTime()
        let fromTime = range.from ? new Date(range.from).getTime() : undefined
        let toTime = range.to ? new Date(range.to).getTime() : undefined
        let hasRangeActive = Boolean(fromTime && toTime && fromTime !== toTime)             // if fromTime and toTime both present & both are not equal -- true

        // console.log(hasRangeActive, fromTime, toTime);

        let nextRange;

        /* 
        if (clickedTime === fromTime || clickedTime === toTime) {                   // double click
          nextRange = { from: triggerDate, to: triggerDate };
        } else if (clickedTime < fromTime) {                                        // clicked on past date -> reset
          nextRange = { from: triggerDate, to: triggerDate };
        } else if (hasRangeActive) {                                                // if full range was active
          nextRange = { from: triggerDate, to: triggerDate };
        } else if (clickedTime > fromTime) {                                        // clicked on future date -> select range
          nextRange = { from: range.from, to: triggerDate };
        } else {                                                                    // inital/ single click 
            nextRange = { from: triggerDate, to: triggerDate };
        }
        */

        if (!hasRangeActive && clickedTime > fromTime) {                            // clicked on future date -> select range
            nextRange = { from: range.from, to: triggerDate };
        } else {
            nextRange = { from: triggerDate, to: triggerDate };                     //inital/ single click
        }

        setRange(nextRange)
        updateParams({
            startDate: format(nextRange.from, "yyyy-MM-dd"),
            endDate: nextRange.to
                ? format(nextRange.to, 'yyyy-MM-dd')
                : format(nextRange.from, 'yyyy-MM-dd')
        })
        console.log(nextRange);
    }

    // function clearFilterDates() {
    //     setRange({ from: undefined, to: undefined })
    //     updateParams({ startDate: null, endDate: null });
    // }

    useEffect(() => {
        const trimmedValue = debouncedValue.trim();
        if (trimmedValue !== filters.search) {                       // If not equal to currect search then only fetch Api
            updateParams({ search: debouncedValue.trim() })
        }

    }, [debouncedValue])                            // * NOTE : We are updating Search Value & passing into debouncedValue
    // But it's not immediately changing the  debounced value -- it changeing the debounced value after a delay
    // and after that delay useEffect running and updating the params finally

    // * Categories Fetch and Load to useState
    async function fetchCategories() {
        setIsCategoriesLoading(true)
        // For the Categories Options Loading
        try {
            let { data: { data } } = await axios.get("https://eventsphere-server-mfdb.onrender.com/api/categories")
            setCategories(data)
        }
        catch (error) {
        }
        setIsCategoriesLoading(false)
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    // Total Categories Number
    const totalCategories = useMemo(() => {                            // Why the UseMemo; otherwise everytime the categories total 
        return categories.reduce((acc, val) => {                       // will be recalculate on every render which we dont need
            return acc + val.eventCount || 0
        }, 0)
    }, [categories])


    function applyPreset(id) {
        const today = new Date()

        /* 
        let nextRange
        if (id === "today") {
            nextRange = { from: today, to: today }
        }

        if (id === "weekend") {
            const sat = isSaturday(today) ? today : nextSaturday(today);
            // console.log(sat);           // will give next saturday if today is not saturday e.g. Sat Dec 05 2026 20:59:43 GMT+0530
            const sun = addDays(sat, 1)
            nextRange = { from: sat, to: sun }
        }

        if (id === "week") {
            nextRange = { from: today, to: addDays(today, 7) }
        }

        if (id === "month") {
            nextRange = { from: today, to: endOfMonth(today) }                 // endOfMonth method gives last date to this month
        }

        if (id === "nextMonth") {
            const nextMonth = addMonths(today, 1)
            nextRange = { from: startOfMonth(nextMonth), to: endOfMonth(nextMonth) }
        }

        setRange({ from: nextRange.from, to: nextRange.to })
        updateParams({
            startDate: format(nextRange.from, "yyyy-MM-dd"),
            endDate: format(nextRange.to, "yyyy-MM-dd")
        })
        */

        // SHORT METHOD
        const presets = {
            today: () => {
                return { from: today, to: today }
            },
            weekend: () => {
                const sat = isSaturday(today) ? today : nextSaturday(today);
                // console.log(sat);           // will give next saturday if today is not saturday e.g. Sat Dec 05 2026 20:59:43 GMT+0530
                const sun = addDays(sat, 1)
                return { from: sat, to: sun }
            },
            week: () => ({ from: today, to: addDays(today, 7) }),
            month: () => ({ from: today, to: endOfMonth(today) }),
            nextMonth: () => {
                const nextMonth = addMonths(today, 1)
                return { from: startOfMonth(nextMonth), to: endOfMonth(nextMonth) }
            }
        }

        const rangeFun = presets[id];
        if (!rangeFun) return;

        const { from, to } = rangeFun()

        setRange({ from, to })
        updateParams({
            startDate: format(from, "yyyy-MM-dd"),
            endDate: format(to, "yyyy-MM-dd")
        })
        setIsDatePickerOpen(false)

    }

    function dateLabel() {
        const from = range?.from
        const to = range?.to
        if (!from) return "Filter by Date";               // NO date is Selected
        if (from && to && from === to) {             // Only from date selected(SIngle day)
            return format(range.from, "MMM dd, yyyy")
        }
        return `${format(from, "MMM dd")}-${format(to, "MMM dd, yyyy")}`

    }

    useEffect(()=>{
        if (!isDatePickerOpen) return;              // if DatePicker is not opened...we dont need this func

        function closeDatePicker(e){
            // console.log(e.target);
            // console.log(datePickerRef.current.contains(e.target));          // if the e.target(where i am clicking containing in date picker reference div (True/False))

            if (!datePickerRef.current.contains(e.target)){
                setIsDatePickerOpen(false)
            }
        }
        document.addEventListener('click', closeDatePicker)

    }, [isDatePickerOpen])

    useEffect(()=>{
        // console.log(window.innerWidth);             // innerWidth = Actual Viewport; OuterWidth = Whole Screen Port

        function checkMobile(){
            // console.log(window.innerWidth < 640);            // true/false
            setIsMobile(window.innerWidth < 640)
        }
        checkMobile();                                  // when component mounts it takes it

        window.addEventListener('resize', checkMobile)      // if resize done then this will happen

        return ()=> window.removeEventListener('resize',checkMobile)
    },[])                       // in dependency array giving window.innerWidth will not work it's not states 😅

    return (
        <div className="space-y-4">
            {/* Top Search & Primary Filters Row */}
            <div className="bg-white rounded-2xl border border-[#EBE8DF] p-3 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                    <span className="text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs">
                        🔍
                    </span>
                    <form onSubmit={handleSearch}
                    >
                        <input
                            value={searchVal}                                                       // Taking the initial value from params
                            onChange={(e) => setSearchVal(e.target.value)}                          // setting the search Value on every change
                            type="text"
                            name="search"
                            placeholder="Search by topic, category, artist, city, or venue..."
                            className={`w-full pl-9 pr-9 py-2 text-sm rounded-xl bg-[#FAF9F5] border border-[#DDD9CE] focus:bg-white focus:border-[#E65100] focus:ring-2 focus:ring-[#E65100]/20 text-[#111] placeholder-stone-400 outline-none transition-all ${isDebouncing && "pr-15"}`}
                        />
                    </form>

                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                        {isDebouncing && (
                            <span className="w-3.5 h-3.5 border-2 border-stone-300 border-t-[#E65100] rounded-full animate-spin" />
                        )}
                        {searchVal && (
                            <button
                                onClick={clearSearch}
                                type="button"
                                aria-label="Clear search"
                                className="text-stone-400 hover:text-stone-700 transition-colors p-0.5 rounded cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* City Filter */}
                <div className="relative min-w-37.5">
                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs" />
                    <select
                        value={filters.city}
                        onChange={(e) => handleChangeCity(e.target.value)}
                        name="city"
                        className="w-full pl-8 pr-7 py-2 text-xs font-medium rounded-xl bg-[#FAF9F5] border border-[#DDD9CE] focus:border-[#E65100] outline-none text-stone-800 appearance-none cursor-pointer"
                    >
                        {
                            CITIES.map((city, i) => (
                                <option value={city} key={i}>
                                    {city === "All" ? "All Locations" : city}
                                </option>
                            ))
                        }
                        {
                            !CITIES.includes(filters.city) && (
                                <option value={filters.city}>
                                    {filters.city}
                                </option>
                            )
                        }
                    </select>

                    <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs" />

                </div>

                {/* Date Filter */}
                <div className="relative min-w-35" ref={datePickerRef}>
                    <button
                        type="button"
                        onClick={() => setIsDatePickerOpen((prev) => !prev)}
                        className={`w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 px-3.5 py-2 text-xs font-medium rounded-xl border transition-all cursor-pointer select-none ${range?.from
                            ? "bg-orange-50 border-orange-200 text-[#C2410C]"
                            : "bg-[#FAF9F5] border-[#DDD9CE] text-stone-700 hover:bg-stone-100"
                            }`}
                    >
                        <Calendar className=" w-4 h-4 absolute  left-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs" />
                        <span className="w-full pl-8 pr-7">{dateLabel()}</span>
                        {range.from ? (
                            <X
                                className=" hover:text-rose-600 w-4 h-4 absolute z-100 right-3 top-1/2 -translate-y-1/2  text-xs"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    // clearFilterDates();
                                    updateParams({startDate : null, endDate : null})
                                }}
                            />
                        ) : (
                            <ChevronDown className=" w-4 h-4 z-100 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs" />
                        )}
                    </button>
                    {
                        isDatePickerOpen && (
                            <div className="fixed inset-x-3 top-20 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 z-50 bg-white rounded-3xl shadow-2xl border border-[#EBE8DF] p-4 sm:p-6 animate-in fade-in zoom-in-95 duration-150 max-h-[88vh] overflow-y-auto sm:max-h-none sm:overflow-visible w-auto sm:w-167.5 max-w-[calc(100vw-1.5rem)] sm:max-w-167.5">
                                {/* Top Segmented Control (Dates vs Flexible) */}
                                <div className="flex justify-center mb-4 sm:mb-5">
                                    <div className="inline-flex p-1 bg-[#EBEAE5] rounded-full">
                                        <button
                                            type="button"
                                            onClick={() => setCalendarTab("dates")}
                                            className={`px-5 sm:px-7 py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all cursor-pointer text-stone-600 hover:text-stone-900 ${calendarTab === 'dates'
                                                ? "bg-white text-stone-900 shadow-sm"
                                                : "text-stone-600 hover:text-stone-900"
                                                }`}
                                        >
                                            Dates
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCalendarTab("flexible")}
                                            className={`px-5 sm:px-7 py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all cursor-pointer text-stone-600 hover:text-stone-900 ${calendarTab === 'flexible'
                                                ? "bg-white text-stone-900 shadow-sm"
                                                : "text-stone-600 hover:text-stone-900"
                                                }`}
                                        >
                                            Flexible
                                        </button>
                                    </div>
                                </div>

                                {calendarTab === 'dates' ? (
                                    <>
                                        {/* Dual-Month Airbnb-style DayPicker */}
                                        <div className="flex justify-center overflow-x-auto py-1">
                                            <DayPicker
                                                numberOfMonths={isMobile ? 1 : 2}                  // Props how much Months will be shown
                                                navLayout="around"
                                                mode="range"
                                                disabled={{ before: new Date() }}                // disabled before today's date
                                                className="airbnb-day-picker"
                                                formatters={{
                                                    formatWeekdayName: (date) => {
                                                        return ["S", "M", "T", "W", "T", "F", "S"][date.getDay()]
                                                    }
                                                }}
                                                selected={range}
                                                onSelect={handleRangeSelect}
                                            />
                                        </div>
                                    </>
                                ) : (
                                    /* Flexible Preset Selector Tab */
                                    <div className="py-6 px-3 space-y-4 max-w-lg mx-auto">
                                        <div className="text-center">
                                            <h4 className="text-sm font-bold text-stone-900">
                                                When do you want to explore?
                                            </h4>
                                            <p className="text-xs text-stone-500 mt-1">
                                                Pick a quick timeframe for upcoming gatherings
                                            </p>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                                            {[
                                                { id: 'today', label: 'Today', desc: 'Happening today' },
                                                { id: 'weekend', label: 'This Weekend', desc: 'Upcoming Sat & Sun' },
                                                { id: 'week', label: 'Next 7 Days', desc: 'Next seven days' },
                                                { id: 'month', label: 'This Month', desc: 'Through month-end' },
                                                { id: 'nextMonth', label: 'Next Month', desc: 'All of next month' },
                                            ].map((p) => (
                                                <button
                                                    key={p.id}
                                                    type="button"
                                                    onClick={() => applyPreset(p.id)}
                                                    className="p-3.5 rounded-2xl border border-[#E0DCCF] hover:border-stone-900 bg-[#FAF9F5] hover:bg-white text-left transition-all cursor-pointer group shadow-2xs hover:shadow-xs"
                                                >
                                                    <div className="text-xs font-bold text-stone-800 group-hover:text-black">
                                                        {p.label}
                                                    </div>
                                                    <div className="text-[11px] text-stone-400 mt-1">
                                                        {p.desc}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Popover Footer */}
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 sm:pt-4 mt-3 border-t border-[#F2EFE8]">
                                    <div className="text-xs text-stone-600 font-medium">
                                        {!range.from
                                            ? "Click on a Start Date"
                                            : range?.from === range?.to
                                                ? `Selected: ${format(range.from, "MMM dd, yyyy")}`
                                                : `${format(range.from, "MMM dd, yyyy")} - ${format(range.to, "MMM dd, yyyy")}`}
                                    </div>
                                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3">
                                        {
                                            range.from && (
                                                <button
                                                    type="button"
                                                    onClick={()=>updateParams({startDate : null, endDate: null})}
                                                    className="text-xs text-stone-600 hover:text-stone-900 font-semibold cursor-pointer underline underline-offset-4"
                                                >
                                                    Clear dates
                                                </button>
                                            )
                                        }
                                        <button
                                            onClick={() => { setIsDatePickerOpen(false) }}
                                            type="button"
                                            className="px-6 py-2 bg-[#222222] hover:bg-black text-white text-xs font-semibold rounded-full cursor-pointer transition-all shadow-sm active:scale-95 ml-auto sm:ml-0"
                                        >
                                            Done
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    }
                </div>

                {/* Sorting Dropdown */}
                <div className="relative min-w-35">
                    <select
                        onChange={handleSorting}
                        value={activeSorting}
                        name="sort"
                        className="w-full px-3 py-2 text-xs font-medium rounded-xl bg-[#FAF9F5] border border-[#DDD9CE] focus:border-[#E65100] outline-none text-stone-800 appearance-none cursor-pointer"
                    >
                        <option value="startDate_asc">Earliest First</option>
                        <option value="startDate_desc">Latest First</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="title_asc">Title: A – Z</option>
                        <option value="title_desc">Title: Z – A</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs" />
                </div>

                {/* Reset Filters CTA */}
                {
                    hasActiveFilters && (
                        <button
                            onClick={() => {
                                // clearFilterDates()
                                clearSearch()
                                resetFilters()
                            }}
                            type="button"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0 cursor-pointer"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset</span>
                        </button>

                    )
                }
            </div>

            {/* Category Suggestions Banner */}
            <div className="bg-orange-50/80 border border-orange-200/80 rounded-xl p-2.5 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs text-orange-950 font-medium flex-wrap">
                    <span className="text-[#E65100] font-bold inline-flex items-center gap-1">
                        <span>🏷️</span> Category match:
                    </span>
                    <span>Looking for events in these categories?</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                        type="button"
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-orange-600 hover:text-white border border-orange-200 text-xs font-semibold text-[#E65100] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                        <span>Technology & AI</span>
                        <span className="text-[10px] opacity-75 font-mono">
                            (14 events)
                        </span>
                        <span>→</span>
                    </button>
                </div>
            </div>

            {/* Categories horizontal pill bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {/* All Disciplines Pill */}
                <button
                    type="button"
                    onClick={() => handleCategories("")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${activeCategory === ""
                        ? "bg-stone-800 text-white border-stone-800"
                        : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
                        }`}
                >
                    <span>All Categories</span>
                    {!isCategoriesLoading && (
                        <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-stone-100 text-stone-500 ${activeCategory === ""
                            ? "bg-white/20 text-white"
                            : "bg-stone-100 text-stone-600"
                            }`}>
                            {totalCategories}
                        </span>
                    )}
                </button>

                {isCategoriesLoading
                    ? [...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="h-8 w-24 rounded-full bg-stone-200 animate-pulse shrink-0"
                        />
                    ))
                    : categories.map((cat) => (
                        <button
                            key={cat._id || cat.id}
                            type="button"
                            onClick={() => updateParams({ category: cat.name })}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${activeCategory === cat.name
                                ? "bg-stone-800 text-white border-stone-800"
                                : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
                                }`}
                        >
                            <span>{cat.name}</span>
                            <span
                                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-stone-100 text-stone-500 ${activeCategory === cat.name
                                    ? "bg-white/20 text-white"
                                    : "bg-stone-100 text-stone-600"
                                    }`}
                            >
                                {cat.eventCount || 0}
                            </span>
                        </button>
                    ))}


            </div>

            {/* Format & Pricing Pills */}
            <div className="flex items-center justify-between text-xs text-stone-500 flex-wrap gap-2 pt-1">

                {/* Formats Filter  */}
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-stone-700">Format:</span>
                    {["", "in-person", "online", "hybrid"].map((f, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => handleFormatChange(f)}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-medium capitalize transition-all cursor-pointer ${activeFormat === f
                                ? "bg-stone-800 text-white border-stone-800"
                                : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
                                }`}
                        >
                            {f === "" ? "All Formats" : f}
                        </button>
                    ))}
                </div>

                {/* Entry Price Filter (Free/Paid) */}
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-stone-700">Entry:</span>
                    <button
                        type="button"
                        onClick={() => handleEntry("")}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${activeEntry === "" || null
                            ? "bg-stone-800 text-white border-stone-800"
                            : "bg-white border-[#DDD9CE] text-stone-600"
                            }`}
                    >
                        All
                    </button>
                    <button
                        type="button"
                        onClick={() => handleEntry(false)}          // isPaid = false (Why? Backend needs like that data)
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${activeEntry === "false"
                            ? "bg-emerald-700 text-white border-emerald-700"
                            : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
                            }`}                    >
                        Free
                    </button>
                    <button
                        type="button"
                        onClick={() => handleEntry(true)}           // isPaid = true
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${activeEntry === "true"
                            ? "bg-stone-800 text-white border-stone-800"
                            : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
                            }`}
                    >
                        Paid
                    </button>
                </div>
            </div>
        </div>
    );
}

// ! Issue in City Filter :
// 1. Capitalize params which should be lowercase
// 2. updating new params lower string should come in capital case in Select
// 3. All Location --> params = city=all; but city=all and no city params both are kinda same