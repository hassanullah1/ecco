// components/admin/Sidebar.js
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useDarkMode } from '@/context/DarkModeContext';
import { 
  FiHome, FiBox, FiShoppingCart, FiUsers, 
  FiBarChart2, FiSettings, FiChevronRight, FiChevronDown 
} from 'react-icons/fi';

export default function Sidebar({ isOpen, toggleSidebar }) {
  const [expandedItems, setExpandedItems] = useState({});
  const pathname = usePathname();
  const { darkMode } = useDarkMode();

  const toggleMenu = (menuName) => {
    setExpandedItems(prev => ({
      ...prev,
      [menuName]: !prev[menuName]
    }));
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: <FiHome />,
      link: '/admin',
    },
    {
      title: 'Products',
      icon: <FiBox />,
      submenu: [
        { title: 'Products', link: '/admin/products' },
        { title: 'Add New', link: '/admin/products/new' },
       
       
      ],
    },
    {
      title: 'Orders',
      icon: <FiShoppingCart />,
      submenu: [
        { title: 'All Orders', link: '/admin/orders' }
      ],
    },
    {
      title: 'Customers',
      icon: <FiUsers />,
      link: '/admin/customers',
    },
    {
      title: 'Reports',
      icon: <FiBarChart2 />,
      link: '/admin/reports',
    },
    {
      title: 'Settings',
      icon: <FiSettings />,
      submenu: [
        { title: 'General', link: '/admin/settings/general' },
        { title: 'Payment', link: '/admin/settings/payment' },
        { title: 'Shipping', link: '/admin/settings/shipping' },
        { title: 'Tax', link: '/admin/settings/tax' },
      ],
    },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${isOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-content">
          {/* Header */}
          <div className="sidebar-header">
            <div className="sidebar-brand">
              <span className="brand-icon">🛍️</span>
              <span className="brand-text">Admin Panel</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="sidebar-nav">
            <ul className="nav-menu">
              {menuItems.map((item, index) => {
                const isActive = pathname === item.link || 
                  (item.submenu && item.submenu.some(sub => sub.link === pathname));
                
                return (
                  <li key={index} className={`nav-item ${isActive ? 'active' : ''}`}>
                    {item.submenu ? (
                      <>
                        <div
                          className="nav-link"
                          onClick={() => toggleMenu(item.title)}
                        >
                          <span className="nav-icon">{item.icon}</span>
                          <span className="nav-text">{item.title}</span>
                          <span className={`nav-arrow ${expandedItems[item.title] ? 'expanded' : ''}`}>
                            {expandedItems[item.title] ? <FiChevronDown /> : <FiChevronRight />}
                          </span>
                        </div>
                        <div className={`submenu ${expandedItems[item.title] ? 'expanded' : ''}`}>
                          {item.submenu.map((sub, subIndex) => (
                            <Link 
                              key={subIndex} 
                              href={sub.link} 
                              className={`submenu-item ${pathname === sub.link ? 'active' : ''}`}
                              onClick={toggleSidebar}
                            >
                              {sub.title}
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : (
                      <Link
                        href={item.link}
                        className="nav-link"
                        onClick={toggleSidebar}
                      >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-text">{item.title}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="sidebar-footer">
            <div className="user-info">
              <div className="user-avatar">
                <img
                  src="/images/admin-avatar.png"
                  alt="Admin"
                />
              </div>
              <div className="user-details">
                <div className="user-name">Admin User</div>
                <div className="user-role">Administrator</div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}