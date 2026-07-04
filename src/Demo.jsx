import React, { useState, useEffect } from 'react';
import { FiSearch, FiRepeat, FiUser, FiMoon, FiBell, FiChevronDown, FiCalendar, FiMapPin } from 'react-icons/fi';

const LandingPage = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [tripType, setTripType] = useState('round');
  const [travellersOpen, setTravellersOpen] = useState(false);
  const [adults, setAdults] = useState(1);
  const [cabinClass, setCabinClass] = useState('Economy');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-[Inter]">
      {/* NAVBAR */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled? 'bg-white/80 backdrop-blur-xl border-b border-[#E5E7EB]' : 'bg-transparent'
      }`}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <h1 className="text- font-semibold text-[#111827]">
                Trip<span className="text-[#2563EB]">Lux</span>
              </h1>

              <div className="hidden lg:flex items-center gap-6 text- text-[#4B5563]">
                {['Flights', 'Hotels', 'Holidays', 'Bus', 'Trains', 'Visa', 'Offers'].map(item => (
                  <a key={item} className="hover:text-[#2563EB] transition-colors cursor-pointer font-medium">
                    {item}
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button className="hidden md:block text- text-[#4B5563] hover:text-[#2563EB]">My Trips</button>
              <FiBell className="w-5 h-5 text-[#4B5563] cursor-pointer hover:text-[#2563EB]" />
              <FiMoon className="w-5 h-5 text-[#4B5563] cursor-pointer hover:text-[#2563EB]" />
              <div className="h-6 w-px bg-[#E5E7EB]" />
              <button className="px-4 py-2 bg-[#2563EB] text-white text- font-medium rounded- hover:bg-[#1D4ED8] transition-all hover:scale-[1.02] shadow-lg shadow-blue-500/20">
                Login
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative h- min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1488085061387-422e29b40080?q=80&w=2831"
            alt="Travel"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#111827]/60 via-[#111827]/40 to-[#F8FAFC]" />
        </div>

        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-16 h-16 bg-white/10 backdrop-blur-md rounded- animate-bounce" style={{animationDelay: '0s', animationDuration: '3s'}} />
        <div className="absolute bottom-32 right-20 w-12 h-12 bg-white/10 backdrop-blur-md rounded- animate-bounce" style={{animationDelay: '1s', animationDuration: '4s'}} />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-8">
            <h2 className="text- font-bold text-white mb-3 leading-tight">
              Discover Your Next Journey
            </h2>
            <p className="text- text-white/90 font-normal">
              Book flights, hotels, and holidays at the best prices
            </p>
          </div>

          {/* SEARCH CARD */}
          <div className="bg-white/95 backdrop-blur-xl rounded- shadow-2xl p-6 md:p-8 border border-white/20">
            {/* Trip Type Tabs */}
            <div className="flex gap-2 mb-6 bg-[#F8FAFC] p-1 rounded- w-fit">
              {[
                { id: 'oneway', label: 'One Way' },
                { id: 'round', label: 'Round Trip' },
                { id: 'multi', label: 'Multi City' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setTripType(tab.id)}
                  className={`px-5 py-2 rounded- text- font-medium transition-all ${
                    tripType === tab.id
                    ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/30'
                      : 'text-[#4B5563] hover:bg-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
              <div className="relative">
                <label className="text- text-[#4B5563] mb-1 block font-medium">From</label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5563] w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Delhi (DEL)"
                    className="w-full pl-10 pr-4 py-3 border-[#E5E7EB] rounded- text- text-[#111827] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="hidden lg:flex items-end justify-center pb-3">
                <button className="p-2 border border-[#E5E7EB] rounded-full hover:bg-[#F8FAFC] hover:border-[#2563EB] hover:rotate-180 transition-all duration-300">
                  <FiRepeat className="w-5 h-5 text-[#2563EB]" />
                </button>
              </div>

              <div className="relative">
                <label className="text- text-[#4B5563] mb-1 block font-medium">To</label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5563] w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Mumbai (BOM)"
                    className="w-full pl-10 pr-4 py-3 border border-[#E5E7EB] rounded- text- text-[#111827] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="relative">
                <label className="text- text-[#4B5563] mb-1 block font-medium">Departure</label>
                <div className="relative">
                  <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5563] w-5 h-5" />
                  <input
                    type="text"
                    placeholder="15 Oct 2026"
                    className="w-full pl-10 pr-4 py-3 border border-[#E5E7EB] rounded- text- text-[#111827] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              {tripType === 'round' && (
                <div className="relative">
                  <label className="text- text-[#4B5563] mb-1 block font-medium">Return</label>
                  <div className="relative">
                    <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B5563] w-5 h-5" />
                    <input
                      type="text"
                      placeholder="22 Oct 2026"
                      className="w-full pl-10 pr-4 py-3 border border-[#E5E7EB] rounded- text- text-[#111827] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
              <div className="relative">
                <label className="text- text-[#4B5563] mb-1 block font-medium">Travellers & Class</label>
                <button
                  onClick={() => setTravellersOpen(!travellersOpen)}
                  className="w-full flex items-center justify-between px-4 py-3 border border-[#E5E7EB] rounded- text- text-[#111827] hover:border-[#2563EB] transition-all"
                >
                  <div className="flex items-center gap-2">
                    <FiUser className="w-5 h-5 text-[#4B5563]" />
                    <span>{adults} Adult, {cabinClass}</span>
                  </div>
                  <FiChevronDown className={`w-5 h-5 text-[#4B5563] transition-transform ${travellersOpen? 'rotate-180' : ''}`} />
                </button>

                {travellersOpen && (
                  <div className="absolute top-full mt-2 w-full bg-white rounded- shadow-2xl border border-[#E5E7EB] p-5 z-20">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text- font-medium text-[#111827]">Adults</p>
                          <p className="text- text-[#4B5563]">12+ years</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setAdults(Math.max(1, adults - 1))}
                            className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:border-[#2563EB] hover:bg-[#F8FAFC] text- text-[#2563EB]"
                          >-</button>
                          <span className="w-8 text-center text- font-medium text-[#111827]">{adults}</span>
                          <button
                            onClick={() => setAdults(adults + 1)}
                            className="w-8 h-8 rounded-full border border-[#E5E7EB] hover:border-[#2563EB] hover:bg-[#F8FAFC] text- text-[#2563EB]"
                          >+</button>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E5E7EB]">
                        <p className="text- text-[#4B5563] mb-2 font-medium">Cabin Class</p>
                        <div className="grid grid-cols-2 gap-2">
                          {['Economy', 'Premium', 'Business', 'First'].map(cls => (
                            <button
                              key={cls}
                              onClick={() => setCabinClass(cls)}
                              className={`px-3 py-2 rounded- text- border transition-all ${
                                cabinClass === cls
                                ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB] font-medium'
                                  : 'border-[#E5E7EB] text-[#4B5563] hover:border-[#2563EB]'
                              }`}
                            >
                              {cls}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="text- text-[#4B5563] mb-1 block font-medium">Fare Type</label>
                <select className="w-full px-4 py-3 border border-[#E5E7EB] rounded- text- text-[#111827] focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 outline-none transition-all">
                  <option>Regular</option>
                  <option>Student</option>
                  <option>Senior Citizen</option>
                  <option>Armed Forces</option>
                </select>
              </div>

              <div className="flex items-end">
                <button className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text- font-semibold py-3 rounded- transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/30 flex items-center justify-center gap-2">
                  <FiSearch className="w-5 h-5" />
                  Search Flights
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-4 border-t border-[#E5E7EB]">
              <span className="text- text-[#4B5563] font-medium">Popular:</span>
              {['Delhi → Dubai', 'Mumbai → London', 'Bangalore → Singapore'].map(dest => (
                <button key={dest} className="px-3 py-1 bg-[#F8FAFC] hover:bg-[#2563EB]/10 text- text-[#4B5563] hover:text-[#2563EB] rounded-full transition-all">
                  {dest}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING DEALS */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text- font-semibold text-[#111827] mb-2">Limited Time Deals</h3>
            <p className="text- text-[#4B5563]">Handpicked offers for your next trip</p>
          </div>
          <button className="text- text-[#2563EB] font-medium hover:underline">View All</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white rounded- overflow-hidden border border-[#E5E7EB] hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer">
              <div className="relative h-48 overflow-hidden">
                <img
                  src={`https://images.unsplash.com/photo-150${i}831274986-0bae8296b4db?q=80&w=2940`}
                  alt="Destination"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-[#F59E0B] text-white text- font-semibold px-3 py-1 rounded-full">
                  40% OFF
                </div>
              </div>
              <div className="p-5">
                <h4 className="text- font-semibold text-[#111827] mb-1">Bali, Indonesia</h4>
                <p className="text- text-[#4B5563] mb-3">5 Days / 4 Nights</p>
                <div className="flex items-baseline gap-2">
                  <span className="text- font-bold text-[#111827]">₹24,999</span>
                  <span className="text- text-[#4B5563] line-through">₹41,999</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage;