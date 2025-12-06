// src/components/SidebarMenuItem.jsx (Cập nhật Font Size và Weight)
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

const SidebarMenuItem = ({ item }) => {
  const [isOpen, setIsOpen] = useState(false);

  const activeClass = 'bg-blue-100 text-blue-700 font-semibold border-r-4 border-blue-600';
  const defaultClass = 'text-sm font-medium text-gray-700 hover:bg-gray-100';

  if (item.children) {
    return (
      <div className="mb-1">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center justify-between w-full py-2 px-3 rounded transition-colors duration-200 ${isOpen ? activeClass : defaultClass}`}
        >
          <div className="flex items-center gap-3">
            <span className="text-lg text-gray-500">{item.icon}</span>
            <span className="text-sm font-medium truncate">{item.name}</span>
          </div>
          <span className={`text-xs transform transition-transform duration-200 ${isOpen ? 'rotate-180 text-gray-500' : 'text-gray-400'}`}>
            ▾
          </span>
        </button>

        {isOpen && (
          <div className="mt-1">
            {item.children.map((child, index) => (
              <NavLink
                key={index}
                to={child.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 py-2 pl-12 pr-3 text-sm transition-colors duration-150 ${isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700 hover:bg-gray-100'}`
                }
              >
                <span className="truncate">{child.name}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mb-1">
      <NavLink
        to={item.path}
        className={({ isActive }) =>
          `flex items-center gap-3 py-2 px-3 rounded transition-colors duration-150 ${isActive ? 'bg-blue-50 text-blue-600 font-semibold' : 'text-gray-700 hover:bg-gray-100'}`
        }
        end={item.path === '/admin'}
      >
        <span className="text-lg text-gray-500">{item.icon}</span>
        <span className="text-sm font-medium truncate">{item.name}</span>
      </NavLink>
    </div>
  );
};

export default SidebarMenuItem;