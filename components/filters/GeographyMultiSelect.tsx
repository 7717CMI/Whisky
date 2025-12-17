'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { useDashboardStore } from '@/lib/store'
import { Check, ChevronDown } from 'lucide-react'

export function GeographyMultiSelect() {
  const { data, filters, updateFilters } = useDashboardStore()
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Standard regional geographies that should always be available
  const standardRegionalGeographies = [
    'Global',
    'North America',
    'Europe',
    'Asia Pacific',
    'Latin America',
    'Middle East',
    'Africa'
  ]

  // Truly dynamic geography options - works with any structure
  // Always includes regional geographies even if data only has Global
  const geographyOptions = useMemo(() => {
    if (!data || !data.dimensions?.geographies) return standardRegionalGeographies

    // Get all geographies from data
    const dataGeographies = data.dimensions.geographies.all_geographies || []

    // Combine data geographies with standard regional geographies
    // This ensures regional options are always available
    const combinedGeographies = new Set([...standardRegionalGeographies, ...dataGeographies])
    const allGeographies = Array.from(combinedGeographies)

    // Sort to put Global first, then regions alphabetically
    allGeographies.sort((a, b) => {
      if (a === 'Global') return -1
      if (b === 'Global') return 1
      return a.localeCompare(b)
    })

    // Filter based on search term
    if (!searchTerm) {
      return allGeographies
    }

    const search = searchTerm.toLowerCase()
    return allGeographies.filter(geo =>
      geo.toLowerCase().includes(search)
    )
  }, [data, searchTerm])

  const handleToggle = (geography: string) => {
    const current = filters.geographies
    const updated = current.includes(geography)
      ? current.filter(g => g !== geography)
      : [...current, geography]
    
    updateFilters({ geographies: updated })
  }

  const handleSelectAll = () => {
    // Include all available geographies (data geographies + standard regional)
    const dataGeographies = data?.dimensions?.geographies?.all_geographies || []
    const combinedGeographies = new Set([...standardRegionalGeographies, ...dataGeographies])
    updateFilters({
      geographies: Array.from(combinedGeographies)
    })
  }

  const handleClearAll = () => {
    updateFilters({ geographies: [] })
  }

  if (!data) return null

  const selectedCount = filters.geographies.length

  return (
    <div className="relative" ref={dropdownRef}>
      
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2 text-left bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between"
      >
        <span className="text-sm text-black">
          {selectedCount === 0 
            ? 'Select geographies...' 
            : `${selectedCount} selected`}
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-96 overflow-hidden">
          {/* Search */}
          <div className="p-3 border-b">
            <input
              type="text"
              placeholder="Search geographies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Actions */}
          <div className="px-3 py-2 bg-gray-50 border-b flex gap-2">
            <button
              onClick={handleSelectAll}
              className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
            >
              Select All
            </button>
            <button
              onClick={handleClearAll}
              className="px-3 py-1 text-xs bg-gray-100 text-black rounded hover:bg-gray-200"
            >
              Clear All
            </button>
          </div>

          {/* Geography List - Truly dynamic, works with any structure */}
          <div className="overflow-y-auto max-h-64">
            {geographyOptions.length === 0 ? (
              <div className="px-3 py-4 text-sm text-black text-center">
                {searchTerm ? 'No geographies found matching your search' : 'No geographies available'}
              </div>
            ) : (
              geographyOptions.map((geography, index) => (
                <label
                  key={geography}
                  className={`flex items-center px-3 py-2 hover:bg-blue-50 cursor-pointer ${
                    index > 0 ? 'border-t border-gray-100' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={filters.geographies.includes(geography)}
                    onChange={() => handleToggle(geography)}
                    className="mr-3 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-black flex-1">{geography}</span>
                  {filters.geographies.includes(geography) && (
                    <Check className="h-4 w-4 text-blue-600" />
                  )}
                </label>
              ))
            )}
          </div>
        </div>
      )}

      {/* Selected Count Badge */}
      {selectedCount > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="text-xs text-black">
            {selectedCount} {selectedCount === 1 ? 'geography' : 'geographies'} selected
          </span>
        </div>
      )}
    </div>
  )
}

