import { createContext, useState, useCallback } from 'react'

export const AppContext = createContext()

export const AppProvider = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState(null)
  const [modalData, setModalData] = useState(null)

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev)
  }, [])

  const openModal = useCallback((type, data = null) => {
    setModalType(type)
    setModalData(data)
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    setModalType(null)
    setModalData(null)
  }, [])

  const navigateTo = useCallback((page) => {
    setCurrentPage(page)
  }, [])

  const value = {
    sidebarOpen,
    toggleSidebar,
    currentPage,
    navigateTo,
    modalOpen,
    modalType,
    modalData,
    openModal,
    closeModal
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}
