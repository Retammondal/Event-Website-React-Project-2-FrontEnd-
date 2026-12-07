import { Button } from '@/components/ui/button'
import { Bookmark, Calendar, Compass, LayoutDashboard, LogOut, Menu, PlusCircle, Search, Sparkles, Ticket, User, X } from 'lucide-react'
import React, { useState } from 'react'
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router'

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // console.log(isMobileMenuOpen);

  const favorites = useSelector((state) => state.favorites.items)
  const [searchQuery, setSearchQuery] = useState("")
  const navigate = useNavigate()          // If want to give page link we use Link but if we want logic use useNavigate Hook
  const isAuthenticated = true;           // Authenticated/ logged in or not (Dummy Data)
  const [userDropDownMenu, setUserDropDownMenu] = useState(false)         // dropdown menu state


  function handleFormSubmit(e) {
    e.preventDefault();
    navigate(`/explore?search=${encodeURIComponent(searchQuery)}`)
    setSearchQuery("")
  }

  return (
    <div className='sticky top-0 z-40 w-full bg-[#FAF9F5]/90 backdrop-blur-md border-b border-[#EBE8DF]'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-18'>

        {/* Left Logo, Icon and Name  */}
        <div className='flex gap-3'>
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-[#E65100] to-[#FF8A65] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform duration-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight text-[#111] leading-tight">
                EventSphere
              </span>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-stone-500">
                Curated Conclaves
              </span>
            </div>
          </Link>

          {/* Middle Menu Option -- hidden only show after middle Screen */}
          <div className="hidden md:flex items-center gap-1">
            <Link
              to="/explore"
              className="px-3.5 py-2 text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 hover:bg-black/3"
            >
              <Compass className="w-4 h-4" />
              <span>Explore</span>
            </Link>

            <Link
              to="/schedule"
              className="px-3.5 py-2 text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 hover:bg-black/3"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule</span>
            </Link>

            <Link
              to="/favorites"
              className="px-3.5 py-2 text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 hover:bg-black/3"
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved</span>
              {
                favorites.length > 0 && (
                  <span className='w-5 h-5 rounded-full bg-orange-100 text-[#E65100] text-[11px] font-bold flex items-center justify-center'>{favorites.length}</span>
                )
              }
            </Link>

            <Link
              to="/profile"
              className="px-3.5 py-2 text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 hover:bg-black/3"
            >
              <User className="w-4 h-4" />
              <span>Profile</span>
            </Link>
          </div>
        </div>

        {/* Form Search  */}
        <div className="hidden lg:flex items-center gap-3 flex-1 max-w-sm mx-6 relative">
          <form
            action=""
            className="w-full relative"
            onSubmit={(e) => handleFormSubmit(e)}>
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search categories, events, venues..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-white border border-[#DDD9CE] focus:border-[#E65100] focus:ring-2 focus:ring-[#E65100]/20 text-[#222] placeholder-stone-400 outline-none transition-all shadow-xs"
            />
          </form>
        </div>

        {/* Right Side Button Div  */}
        <div className="hidden md:flex items-center gap-3">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-dashed hover:border-[#E65100] hover:text-[#E65100]"
          >
            <Link to="/create-event">
              <PlusCircle className="w-4 h-4" />
              <span>Host Event</span>
            </Link>
          </Button>

          {isAuthenticated ? (
            // <h1>Logged In</h1>
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserDropDownMenu((prev) => !prev)}
                className="flex items-center gap-2.5 p-1.5 rounded-2xl hover:bg-black/5 transition-colors cursor-pointer select-none"
              >
                <img
                  src="https://api.dicebear.com/7.x/initials/svg?seed=John%20Doe"
                  alt="John Doe"
                  className="w-8 h-8 rounded-full object-cover border border-[#DDD9CE]"
                />
                <div className="text-left hidden xl:block">
                  <p className="text-xs font-semibold text-[#111] leading-none">
                    John
                  </p>
                  <p className="text-[10px] text-stone-500 capitalize">User</p>
                </div>
              </button>
              {userDropDownMenu && (
                // <h1>Drop Down Menu</h1>
                // * onMouseLeave() --> What it does? => When mouse leaves UserDropDownMenu set to 'false'
                <div onMouseLeave={() => setUserDropDownMenu(false)} className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-float border border-[#EBE8DF] py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2.5 border-b border-[#F2EFE8]">
                    <p className="text-xs font-bold text-[#111] truncate">
                      John Doe
                    </p>
                    <p className="text-[11px] text-stone-500 truncate">
                      john.doe@example.com
                    </p>
                    {/* <div className="mt-1">
                      <Badge variant="amber" size="sm" dot>
                        User
                      </Badge>
                    </div> */}
                  </div>

                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => setUserDropDownMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-stone-700 hover:bg-stone-50 hover:text-[#111]"
                    >
                      <User className="w-4 h-4 text-stone-400" />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to="/dashboard"
                      onClick={() => setUserDropDownMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-stone-700 hover:bg-stone-50 hover:text-[#111]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-stone-400" />
                      <span>Management Portal</span>
                    </Link>

                    <Link
                      to="/my-registrations"
                      onClick={() => setUserDropDownMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-stone-700 hover:bg-stone-50 hover:text-[#111]"
                    >
                      <Ticket className="w-4 h-4 text-stone-400" />
                      <span>My Tickets & Passes</span>
                    </Link>

                    <Link
                      to="/schedule"
                      onClick={() => setUserDropDownMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs text-stone-700 hover:bg-stone-50 hover:text-[#111]"
                    >
                      <Calendar className="w-4 h-4 text-stone-400" />
                      <span>My Itinerary</span>
                    </Link>
                  </div>

                  <div className="pt-1 border-t border-[#F2EFE8]">
                    <button
                      type="button"
                      onClick={() => setUserDropDownMenu(false)}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <h1>Not Logged In</h1>
          )}
        </div>


        <div className='flex items-center md:hidden gap-2'>
          <Link to="/explore">
            <button className='p-2 rounded-xl text-stone-700 hover:bg-black/5'>
              <Search className='w-5 h-5' />
            </button>
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className='p-2 rounded-xl text-stone-700 hover:bg-black/5'
          >
            {isMobileMenuOpen ? (<X className="w-6 h-6" />) : (<Menu className='w-6 h-6' />)}                  {/* isMobileMenu = True --> Menu Open, False -> Close  */}
          </button>
        </div>


      </div>

      {/* IN Smaller Screen If we click on Menu wee will get this  */}

      {isMobileMenuOpen && (
        <div className='md:hidden border-t border-[#EBE8DF] bg-[#FAF9F5] px-4 pt-3 pb-6 space-y-4'>
          <form action="" className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search events, cities..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-white border border-[#DDD9CE] outline-none"
            />
          </form>
          <div className="flex flex-col gap-1">
            <Link
              to="/explore"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-black/5"
            >
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4 text-stone-500" /> Explore Events
              </div>
            </Link>

            <Link
              to="/schedule"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-black/5"
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-stone-500" /> My Schedule
              </div>
            </Link>

            <Link
              to="/favorites"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-black/5"
            >
              <div className="flex items-center gap-3">
                <Bookmark className="w-4 h-4 text-stone-500" /> Saved Events
              </div>
            </Link>

            <Link
              to="/profile"
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-stone-800 hover:bg-black/5"
            >
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-stone-500" /> Member Profile
              </div>
            </Link>

            <Link
              to="/create-event"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#E65100] hover:bg-orange-50"
            >
              <PlusCircle className="w-4 h-4" /> Host an Event
            </Link>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <div className="w-full py-2.5 px-4 text-xs font-semibold rounded-xl bg-stone-100 text-stone-600 border border-[#DDD9CE] text-center select-none shadow-xs">
              Sign In & Sign Up — Coming Soon
            </div>
          </div>
        </div>
      )}


    </div>
  )
}

export default Navbar
// * Concept : About Using useState for Mobile Menu toggling
// ? Button = asChild using as Slot (Radix UI) in 'Host Event'

// ! Bug : On Profile User Icon if we go to other it will still be there?
