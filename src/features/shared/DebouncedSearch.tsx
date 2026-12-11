import { useEffect, useState } from 'react'

interface DebouncedSearchProps {
  placeholder?: string
  onSearch: (value: string) => void
  delay?: number
}

export function DebouncedSearch({ placeholder = 'Buscar…', onSearch, delay = 400 }: DebouncedSearchProps) {
  const [value, setValue] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => onSearch(value.trim()), delay)
    return () => clearTimeout(timer)
  }, [value, delay, onSearch])

  return (
    <div className="relative">
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        maxLength={100}
        className="h-8 w-full rounded-lg border-0 bg-zinc-100 px-3 text-sm text-zinc-900 placeholder:text-zinc-500 focus:bg-white focus:outline-2 focus:outline-offset-1 focus:outline-zinc-400 sm:w-64"
      />
    </div>
  )
}
