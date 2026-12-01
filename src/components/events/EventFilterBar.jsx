import { useDebounce } from "@/hooks/useDebounce";
import { useEventFilters } from "@/hooks/useEventFilters";
import axios from "axios";
import { ArrowDown, Calendar, Calendar1, ChevronDown, MapPin, RotateCcw, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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

export default function EventFilterBar() {
    const { updateParams, filters, hasActiveFilters, resetFilters } = useEventFilters();

    const [categories, setCategories] = useState([])                                // categories Data Loading from API
    const [isCategoriesLoading, setIsCategoriesLoading] = useState(true)

    const activeFormat = filters.format                                             // Current Active Data which is in Params 
    const activeEntry = String(filters.isPaid)                                      // (Filters is also taking data from Current Parameter)
    const activeCategory = filters.category

    const [searchVal, setSearchVal] = useState(filters.search);                     // ? Why this Initial Value?
                                                                                    // Whenever we will give Search Value to params --> directly show in search bar also
    const debouncedValue = useDebounce(searchVal)                                   

    const isDebouncing = searchVal.trim() !== filters.search.trim()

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
    function clearSearch() {
        setSearchVal("");
        updateParams({ search: "" })
    }
    function handleChangeCity(city) {
        updateParams({ city: city })
    }

    function handleSorting(e){
        const [sort, order] = e.target.value.split("_")                 // e.target.value = startDate_asc ==> [startDate,asc]
        updateParams({ sort , order })
        // * Note : value is given from Backend and values will given in url and backend will handle that all
    }

    useEffect(() => {
        const trimmedValue = debouncedValue.trim();
        if (trimmedValue !== filters.search) {                       // If not equal to currect search then only fetch Api
            updateParams({ search: debouncedValue.trim() })
        }

    }, [debouncedValue, filters.search])                            // * NOTE : We are updating Search Value & passing into debouncedValue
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
                <div className="relative">
                    <button
                        type="button"
                        className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl border transition-all cursor-pointer select-none bg-[#FAF9F5] border-[#DDD9CE] text-stone-700 hover:bg-stone-100"
                    >
                        <Calendar1 className="w-4 h-4" />
                        <span>Filter by Date</span>
                        <ChevronDown className="w-4 h-4 text-stone-400 text-xs" />
                    </button>
                </div>

                {/* Sorting Dropdown */}
                <div className="relative min-w-35">
                    <select
                    onChange={handleSorting}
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
                    onClick={resetFilters}
                    type="button"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0 cursor-pointer"
                >
                    <RotateCcw className="w-3.5 h-3.5"/>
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