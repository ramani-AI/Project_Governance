import { useState, useCallback } from 'react'

export const usePagination = (initialPageSize = 50) => {
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [totalItems, setTotalItems] = useState(0)

  const goToPage = useCallback((page) => {
    setCurrentPage(Math.max(1, page))
  }, [])

  const nextPage = useCallback(() => {
    setCurrentPage((prev) => prev + 1)
  }, [])

  const prevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1))
  }, [])

  const changePageSize = useCallback((newSize) => {
    setPageSize(newSize)
    setCurrentPage(1)
  }, [])

  const totalPages = Math.ceil(totalItems / pageSize)
  const skip = (currentPage - 1) * pageSize

  return {
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    skip,
    setTotalItems,
    goToPage,
    nextPage,
    prevPage,
    changePageSize,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1
  }
}

export default usePagination
