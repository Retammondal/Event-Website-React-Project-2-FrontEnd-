import { useEffect, useState } from "react";

export function useDebounce(value,delay=350){               // inside this we will receive value not function
    const [debouncedValue, setDebouncedValue] = useState(value)

    useEffect(()=>{
        const timer = setTimeout(()=>{
            setDebouncedValue(value)
        }, delay)

        return () =>{
            clearTimeout(timer)                     // what is it doing?
        }                                           // in next run it will first clear the existing timer then run new timer
    }, [value,delay])
    return debouncedValue
}