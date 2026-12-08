'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { FiSearch, FiX, FiChevronDown } from 'react-icons/fi';
import { getAllServicesClient } from '@/api-services/service/getAllServicesClient';
import { getAllPackagesClient } from '@/api-services/package/getAllPackagesClient';

type SearchResult = {
  _id: string;
  name: string;
  type: 'service' | 'package';
  slug: string;
  price: number;
};

type SearchCategory = 'all' | 'service' | 'package';

export default function MobileSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<SearchCategory>('all');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [currentPlaceholderIndex, setCurrentPlaceholderIndex] = useState(0);
  const [placeholderVisible, setPlaceholderVisible] = useState(true);

  // Sample placeholder texts that will rotate
  const placeholderTexts = {
    all: [
      'Search for Blood Test...',
      'Search for Urine Test...',
      'Search for Diabetes Test...',
      'Search for Pregnancy Package...',
      'Search for Cardiac Care...',
      'Search for Dengue...',
      'Search for Covid 19 Test...',
    ],
    service: [
      'Search for CBC Test...',
      'Search for Urine Test...',
      'Search for Covid-19 Test...',
    ],
    package: [
      'Search for Complete Body Checkup...',
      'Search for Women\'s Health...',
      'Search for Cardiac Care...',
      'Search for Dengue...',
      'Search for Pregnancy Package...',
      'Search for Diabetes Care...',
    ]
  };

  // Animate placeholder text with transitions
  useEffect(() => {
    const texts = placeholderTexts[selectedCategory];
    let currentIndex = 0;

    const cyclePlaceholders = () => {
      // Fade out current placeholder
      setPlaceholderVisible(false);

      // After fade out completes, change text and fade in
      setTimeout(() => {
        currentIndex = (currentIndex + 1) % texts.length;
        setCurrentPlaceholderIndex(currentIndex);
        setPlaceholderVisible(true);
      }, 300); // Matches the transition duration
    };

    // Initial setup
    const interval = setInterval(cyclePlaceholders, 3000);

    return () => clearInterval(interval);
  }, [selectedCategory]);


  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const fetchResults = useCallback(async (searchText: string) => {
    if (searchText.length < 2) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      let services: SearchResult[] = [];
      let packages: SearchResult[] = [];

      if (selectedCategory === 'all' || selectedCategory === 'service') {
        const { data: servicesData } = await getAllServicesClient(
          `search=${encodeURIComponent(searchText)}&limit=5&sort=name slug&fields=name,priceVariant,slug&nestedFilter=true`
        );
        services = servicesData.map((item: any) => ({
          ...item,
          type: 'service',
          price: item.priceVariant?.length > 0 ? item.priceVariant[0]?.price : 0
        }));
      }

      if (selectedCategory === 'all' || selectedCategory === 'package') {
        const { data: packagesData } = await getAllPackagesClient(
          `search=${encodeURIComponent(searchText)}&limit=5&sort=name slug&fields=name,total,slug&nestedFilter=true`
        );
        packages = packagesData.map((item: any) => ({
          ...item,
          type: 'package',
          price: item.total
        }));
      }

      setResults([...services, ...packages]);
    } catch (error) {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory]);

  const debouncedFetchResults = useCallback(
    debounce((searchText: string) => fetchResults(searchText), 300),
    [fetchResults]
  );

  useEffect(() => {
    debouncedFetchResults(query);
  }, [query, selectedCategory, debouncedFetchResults]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleResultClick = (result: SearchResult) => {
    if (result.type === 'service') {
      router.push(`/diagnostic/${result.slug}`);
    } else {
      router.push(`/package/${result.slug}`);
    }
    setIsSearchFocused(false);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    inputRef.current?.focus();
  };

  return (
    <div className="container ps-4 py-3">
      <div className="relative w-full max-w-5xl mx-auto" ref={searchRef}>
        <div className="flex items-center w-full bg-white rounded-lg shadow-sm border border-gray-200 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
          {/* Category Dropdown - Improved Styling */}
          <div className="relative">
            <button
              type="button"
              className="flex items-center justify-between h-10 px-2 bg-gray-50 border-r border-gray-200 focus:outline-none rounded-l-lg hover:bg-gray-100 transition-colors"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <span className="text-sm font-medium text-gray-700 capitalize whitespace-nowrap">
                {selectedCategory === 'all' ? 'All' : selectedCategory}
              </span>
              <FiChevronDown
                className={`ml-1 text-gray-500 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {isDropdownOpen && (
              <div className="absolute z-30 mt-1 w-32 bg-white rounded-md shadow-lg border border-gray-200 transition-opacity duration-200">
                <ul className="py-1 text-sm text-gray-900">
                  {(['all', 'service', 'package'] as SearchCategory[]).map((category) => (
                    <li key={category}>
                      <button
                        type="button"
                        className={`block w-full text-left px-4 py-2 capitalize hover:bg-blue-50 ${selectedCategory === category ? 'bg-blue-100 text-blue-700' : ''}`}
                        onClick={() => {
                          setSelectedCategory(category);
                          setIsDropdownOpen(false);
                          inputRef.current?.focus();
                        }}
                      >
                        {category === 'all' ? 'All' : category}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Search Input with Animated Placeholder */}
          <div className="relative flex-1 h-10 bg-gray-100 rounded-r-lg">
            <input
              name='search'
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => { setIsSearchFocused(true); setIsDropdownOpen(false); }}
              className="w-full h-full px-2 pr-8 focus:outline-none bg-transparent text-gray-900 absolute top-0 left-0"
              aria-label="Search for tests and packages"
            />

            {/* Animated Placeholder */}
            {!query && (
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                {placeholderTexts[selectedCategory].map((text, index) => (
                  <span
                    key={index}
                    className={`absolute left-2 top-2 text-gray-800 transition-opacity duration-300 truncate w-full max-w-[80%] ${index === currentPlaceholderIndex && placeholderVisible
                      ? 'opacity-100'
                      : 'opacity-0'
                      }`}
                  >
                    {text}
                  </span>
                ))}
              </div>
            )}

            {/* Clear and Search Icons */}
            {query ? (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-0 top-0 px-2 h-full flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                <FiX size={18} />
              </button>
            ) : <div className="absolute right-0 top-0 h-full flex items-center justify-center px-2 text-blue-600">
              <FiSearch className='text-gray-400' size={20} />
            </div>}

          </div>
        </div>

        {/* Search Results - Improved Styling */}
        {isSearchFocused && (results.length > 0 || isLoading) && (
          <div className={`absolute left-0 z-20 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 max-h-96 overflow-y-auto transition-all duration-200 ${results.length > 0 ? 'opacity-100' : 'opacity-0'
            }`}>
            {isLoading ? (
              <div className="flex justify-center items-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <ul className="py-2 divide-y divide-gray-100">
                {results.map((result) => (
                  <li key={`${result.type}-${result._id}`}>
                    <button
                      type="button"
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 flex justify-between items-center transition-colors"
                      onClick={() => handleResultClick(result)}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-md ${result.type === 'service' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                          {result.type === 'service' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M9.504 1.132a1 1 0 01.992 0l1.75 1a1 1 0 11-.992 1.736L10 3.152l-1.254.716a1 1 0 11-.992-1.736l1.75-1zM5.618 4.504a1 1 0 01-.372 1.364L5.016 6l.23.132a1 1 0 11-.992 1.736L4 7.723V8a1 1 0 01-2 0V6a.996.996 0 01.52-.878l1.734-.99a1 1 0 011.364.372zm8.764 0a1 1 0 011.364-.372l1.733.99A1.002 1.002 0 0118 6v2a1 1 0 11-2 0v-.277l-.254.145a1 1 0 11-.992-1.736l.23-.132-.23-.132a1 1 0 01-.372-1.364zm-7 4a1 1 0 011.364-.372L10 8.848l1.254-.716a1 1 0 11.992 1.736L11 10.58V12a1 1 0 11-2 0v-1.42l-1.246-.712a1 1 0 01-.372-1.364zM3 11a1 1 0 011 1v1.42l1.246.712a1 1 0 11-.992 1.736l-1.75-1A1 1 0 012 14v-2a1 1 0 011-1zm14 0a1 1 0 011 1v2a1 1 0 01-.504.868l-1.75 1a1 1 0 11-.992-1.736L16 13.42V12a1 1 0 011-1zm-9.618 5.504a1 1 0 011.364-.372l.254.145V16a1 1 0 112 0v.277l.254-.145a1 1 0 11.992 1.736l-1.735.992a.995.995 0 01-1.022 0l-1.735-.992a1 1 0 01-.372-1.364z" clipRule="evenodd" />
                            </svg>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{result.name}</p>
                          <p className="text-xs text-gray-500 capitalize mt-1">
                            {result.type === 'service' ? 'Diagnostic Test' : 'Health Package'}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-blue-600 whitespace-nowrap">
                        ৳{result.price.toLocaleString()}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* No Results Found */}
        {isSearchFocused && query.length >= 2 && !isLoading && results.length === 0 && (
          <div className="absolute z-20 mt-2 w-full bg-white rounded-lg shadow-lg border border-gray-200 p-4 transition-opacity duration-200">
            <p className="text-gray-500 text-center">
              No {selectedCategory === 'all' ? 'results' : selectedCategory + 's'} found for "{query}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
}