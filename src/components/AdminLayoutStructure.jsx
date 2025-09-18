// components/AdminLayoutStructure.js
'use client';

import { useState, useEffect } from 'react';
import { useDarkMode } from '@/context/DarkModeContext';
import AdminHeader from '@/components/admin/AdminHeader';
import Sidebar from '@/components/admin/Sidebar';
import "@/styles/admin.css"

export default function AdminLayoutStructure({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { darkMode } = useDarkMode();

  // Handle responsive sidebar behavior
  useEffect(() => {
    const handleResize = () => {
      // On larger screens, sidebar is open by default
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };

    handleResize(); // Set initial state
    window.addEventListener('resize', handleResize);
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className={`admin-container ${darkMode ? 'dark' : 'light'}`}>
      
      <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={toggleSidebar}
        />
        <AdminHeader
        toggleSidebar={toggleSidebar}
        sidebarOpen={sidebarOpen}
      />
      <div className="admin-content-wrapper">
        
        <main className={`admin-main ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
          <div className="main-content">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}