import { useMemo } from "react";
import { useSearchParams } from "react-router";


// ! Problem : Till now we are managing filters and updating in lot of positions together -- lot of repetiveness..
// Everytime we have to update params and then slicer
// From now We are giving priority to params --> then to others
// There is no sense of using and Creating Slice ==> We can directly manage through Params

// Custom Hooks --> This is going to be Single source of truth

export function useEventFilters() {
    const [searchParams, setSearchParams] = useSearchParams();              // searchParams.toString()) --> give all params
    // console.log(searchParams.toString());                                // = page-1(* May be it's not in url, doesn't matter, it's in params)


    // ? Why we are taking useMemo ==> filters will only create when searchParams changes otherwiise by taking normal Object it's calling infinite api call
    const filters = useMemo(() => {
        return {
            format: searchParams.get("format") || "",
            isPaid: searchParams.get("isPaid") === "true" ? true : searchParams.get("isPaid") === "false" ? false : "",
            category: searchParams.get("category") || "",
            search: searchParams.get("search") || "",
            city: searchParams.get("city") || "All",
            sort: searchParams.get("sort") || "startDate",
            order: searchParams.get('order') || "asc",
            startDate: searchParams.get('startDate') || null,
            endDate: searchParams.get('endDate') || null
            // Here as we are getting data from URL it will always be string no Problem
        }
    }, [searchParams])

    // * This Function is to Update Parameters
    // Takes the Input {format : format-Name} ==> updates the Parameter : (?format=format-Name)
    function updateParams(updates) {
        const params = new URLSearchParams(searchParams);
        Object.entries(updates).forEach(([key, value]) => {
            if (value !== undefined && value !== "" && value !== null) {
                params.set(key, String(value))                 // why string; as we are passing boolean in some records...
            } else {
                params.delete(key)
            }
        })
        setSearchParams(params)
    }

    // * Function for creating dummy params and pass into api call
    function apiQueryString() {
        const params = new URLSearchParams();
        if (filters.format) {
            params.set("format", filters.format);
        }

        if (filters.isPaid !== "") {
            params.set("isPaid", String(filters.isPaid))
        }

        if (filters.category) {
            params.set("category", filters.category)
        }
        if (filters.search) {
            params.set("search", filters.search)
        }
        if (filters.city !== "All") {
            params.set('city', filters.city)
        }
        if (filters.sort) {
            params.set('sort', String(filters.sort))
        }
        if (filters.order) {
            params.set('order', String(filters.order))
        }
        if (filters.startDate) {
            params.set("startDate", filters.startDate);
        }
        if (filters.endDate) {
            params.set("endDate", filters.endDate);
        }
        return params.toString();
    }

    const hasActiveFilters = useMemo(() => {
        return Boolean(filters.search
            || filters.category
            || filters.city !== "All"
            || filters.isPaid !== ""
            || filters.order !== "asc"
            || filters.sort !== 'startDate'
            || filters.format
            || filters.startDate
            || filters.endDate
        )                                  // ? What this Boolean() is doing?
        // If filters.search has any value give True; else False
    }, [filters])

    function resetFilters() {
        setSearchParams(new URLSearchParams());
        // setRange({ from: undefined, to: undefined })
        // updateParams({
        //     format: "",
        //     isPaid: "",
        //     category: "",
        //     search: "",
        //     city: "",
        //     sort: "",
        //     order: "",
        //     startDate: "",
        //     endDate: ""
        // })
    }


    return {
        updateParams,
        searchParams,
        filters,
        apiQueryString,
        hasActiveFilters,
        resetFilters
    }
}