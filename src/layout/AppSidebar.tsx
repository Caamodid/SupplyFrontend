"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import { useAuth } from "../context/AuthContext";
import {
  ChevronDownIcon,
  PlugInIcon,
  Settings,
  Products,
  Warehouse,
  Sales,
  Purchase,
} from "../icons/index";

/* =========================
   Debug Configuration
========================= */
const DEBUG = false; // Changed to false to prevent console spam

/* =========================
   Types
========================= */
type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { 
    name: string; 
    path: string; 
    pro?: boolean; 
    new?: boolean;
    requiredRole?: string[]; // Role requirements for SUB items ONLY
  }[];
};

type OpenSubmenuType = {
  type: 'main' | 'others';
  index: number;
};

/* =========================
   Menu Data - ALL main menus show, only sub-items have role requirements
========================= */
const mainMenuItems: NavItem[] = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
    name: "Dashboard",
    path: "/",
  },
];

const othersItems: NavItem[] = [
  {
    icon: <Settings />,
    name: "Settings",
    subItems: [
      { name: "Users", path: "/users", requiredRole: ['Admin','Administrator'] },
      { name: "Company", path: "/Company", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Branch", path: "/Company/Branch", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Expenses Type", path: "/Finance/ExpenseType", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Expenses", path: "/Finance/Expenses", requiredRole: ['admin', 'manager','Administrator'] },
    ],
  },
  {
    icon: <Products />,
    name: "Products",
    subItems: [
      { name: "Category", path: "/Company/Category", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Item Types", path: "/Company/CategoryType", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Items", path: "/Product" },
    ],
  },
  {
    icon: <Sales />,
    name: "Sales",
    subItems: [
      { name: "Customer", path: "/Sales", requiredRole: ['admin', 'manager', 'user' ,'Administrator'] },
      { name: "Sales List", path: "/Sales/List" },
      { name: "Create Sales", path: "/Sales/Create", requiredRole: ['admin', 'manager', 'user','Administrator'] },
      { name: "Invoices", path: "/Sales/Invoice" },
      { name: "Cancelled Sales", path: "/buttons", requiredRole: ['admin','Administrator'] },
      { name: "Customer Credits", path: "/Sales/Credit", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Payments Received", path: "/Sales/Payment", requiredRole: ['admin', 'manager','Administrator'] },
    ],
  },
  {
    icon: <Warehouse />,
    name: "Inventory",
    subItems: [
      { name: "Stock", path: "/Inventory", requiredRole: ['admin', 'manager', 'user','Administrator'] },
      { name: "Transfer stock", path: "/Inventory/Transfer", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Convert stock", path: "/Inventory/Convert", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Stock adjustment", path: "/Inventory/Adjustment", pro: false, requiredRole: ['admin' ,'Administrator'] },
      { name: "Stock movement ", path: "/Inventory/Movement", pro: false, requiredRole: ['admin', 'manager','Administrator'] },
    ],
  },
  {
    icon: <Purchase />,
    name: "Purchases",
    subItems: [
      { name: "Suppliers", path: "/Suppliers", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Purchase Orders", path: "/Suppliers/List", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Order Approval", path: "/avatars", requiredRole: ['admin','Administrator'] },
    ],
  },
  {
    icon: <Purchase />,
    name: "Finance",
    subItems: [
      { name: "Expenses Summary", path: "/Finance/ExpensesSummary", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Revenue Summary", path: "/Finance/IncomeSummary", requiredRole: ['admin', 'manager','Administrator'] },
      { name: "Income Statement", path: "/Finance/IncomeStatment", pro: false, requiredRole: ['admin','Administrator'] },
    ],
  },
  {
    icon: <PlugInIcon />,
    name: "Authentication",
    subItems: [
      { name: "Sign In", path: "/signin", requiredRole: ['guest'] },
      { name: "Sign Up", path: "/signup", requiredRole: ['guest'] },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { user, isAuthenticated, hasRole } = useAuth();
  const pathname = usePathname();
  
  // FIXED: Properly typed useState with initial value
  const [openSubmenu, setOpenSubmenu] = useState<OpenSubmenuType | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  
  const isActive = useCallback((path: string) => {
    return path === pathname;
  }, [pathname]);

  // Filter sub-items based on role
  const filteredMainItems = useMemo(() => {
    return mainMenuItems.map(item => {
      const filteredSubItems = item.subItems?.filter(sub => {
        if (!sub.requiredRole) return true;
        if (!isAuthenticated) return sub.requiredRole.includes('guest');
        return hasRole(sub.requiredRole);
      }) || [];
      
      return {
        ...item,
        subItems: filteredSubItems
      };
    });
  }, [isAuthenticated, hasRole]);

  const filteredOthersItems = useMemo(() => {
    return othersItems.map(item => {
      const filteredSubItems = item.subItems?.filter(sub => {
        if (!sub.requiredRole) return true;
        if (!isAuthenticated) return sub.requiredRole.includes('guest');
        return hasRole(sub.requiredRole);
      }) || [];
      
      return {
        ...item,
        subItems: filteredSubItems
      };
    });
  }, [isAuthenticated, hasRole]);

  // Set active submenu based on current path - FIXED VERSION
  useEffect(() => {
    let foundMenu: OpenSubmenuType | null = null;
    
    // Check main items
    mainMenuItems.forEach((nav, index) => {
      if (nav.path && isActive(nav.path)) {
        foundMenu = { type: "main", index };
      }
    });
    
    // Check others items
    if (!foundMenu) {
      filteredOthersItems.forEach((nav, index) => {
        nav.subItems?.forEach((sub) => {
          if (isActive(sub.path)) {
            foundMenu = { type: "others", index };
          }
        });
      });
    }
    
    // FIXED: Safe state update without infinite loop
    setOpenSubmenu(prev => {
      if (foundMenu) {
        if (!prev) return foundMenu;
        if (prev.type !== foundMenu.type || prev.index !== foundMenu.index) {
          return foundMenu;
        }
        return prev;
      } else {
        // If no active menu found, close any open submenu
        return prev ? null : prev;
      }
    });
  }, [pathname, isActive, filteredOthersItems]); // Removed openSubmenu from dependencies

  // Update submenu height when submenu opens
  useEffect(() => {
    if (openSubmenu) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      const el = subMenuRefs.current[key];
      if (el) {
        setSubMenuHeight((prev) => ({ ...prev, [key]: el.scrollHeight }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = useCallback((index: number, type: 'main' | 'others') => {
    setOpenSubmenu((prev) =>
      prev && prev.type === type && prev.index === index ? null : { type, index }
    );
  }, []);

  const shouldShowSubItem = useCallback((subItem: { requiredRole?: string[] }): boolean => {
    if (!subItem.requiredRole) return true;
    if (!isAuthenticated) return subItem.requiredRole.includes('guest');
    return hasRole(subItem.requiredRole);
  }, [isAuthenticated, hasRole]);

  const hasVisibleSubItems = useCallback((item: NavItem): boolean => {
    if (!item.subItems || item.subItems.length === 0) return false;
    return item.subItems.some(sub => shouldShowSubItem(sub));
  }, [shouldShowSubItem]);

  const renderMenuItems = useCallback((items: NavItem[], type: 'main' | 'others') => (
    <ul className="flex flex-col gap-1 px-3">
      {items.map((nav, index) => {
        const isSubMenuOpen = openSubmenu?.type === type && openSubmenu?.index === index;
        const isPathActive = nav.path ? isActive(nav.path) : false;
        const hasSubItems = nav.subItems && nav.subItems.length > 0;
        const hasVisibleSubs = hasVisibleSubItems(nav);

        return (
          <li key={nav.name} className="relative">
            {hasSubItems ? (
              <button
                onClick={() => handleSubmenuToggle(index, type)}
                className={`w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300
                  ${isSubMenuOpen
                    ? "bg-[#1e293b] text-[#818cf8] border-l-4 border-[#6366f1]"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                  } ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"}`}
                disabled={!hasVisibleSubs}
              >
                <span className={`transition-colors duration-300 ${isSubMenuOpen ? "text-[#818cf8]" : "group-hover:text-white"}`}>
                  {nav.icon}
                </span>

                {(isExpanded || isHovered || isMobileOpen) && (
                  <>
                    <span className="text-[14px] font-medium flex-1 text-left">{nav.name}</span>
                    {hasVisibleSubs ? (
                      <ChevronDownIcon
                        className={`ml-auto w-4 h-4 transition-transform duration-300 opacity-60
                          ${isSubMenuOpen ? "rotate-180 opacity-100" : ""}`}
                      />
                    ) : (
                      <span className="ml-auto text-xs text-slate-500">Locked</span>
                    )}
                  </>
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  href={nav.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300
                    ${isPathActive
                      ? "bg-[#1e293b] text-[#818cf8] border-l-4 border-[#6366f1]"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
                >
                  <span className={`${isPathActive ? "text-[#818cf8]" : ""}`}>{nav.icon}</span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="text-[14px] font-medium">{nav.name}</span>
                  )}
                </Link>
              )
            )}

            {/* Sub-items list */}
            {nav.subItems && hasVisibleSubs && (isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => { subMenuRefs.current[`${type}-${index}`] = el; }}
                className="overflow-hidden transition-all duration-300 ease-in-out"
                style={{
                  height: isSubMenuOpen ? `${subMenuHeight[`${type}-${index}`] || 0}px` : "0px",
                  opacity: isSubMenuOpen ? 1 : 0
                }}
              >
                <ul className="ml-7 mt-1 border-l border-slate-700 pl-4 space-y-1">
                  {nav.subItems
                    .filter(sub => shouldShowSubItem(sub))
                    .map((sub) => (
                      <li key={sub.name}>
                        <Link
                          href={sub.path}
                          className={`block py-2 text-sm transition-all duration-200 
                            ${isActive(sub.path)
                              ? "text-[#818cf8] font-semibold"
                              : "text-slate-500 hover:text-slate-200"}`}
                        >
                          {sub.name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  ), [isExpanded, isHovered, isMobileOpen, openSubmenu, isActive, hasVisibleSubItems, shouldShowSubItem, handleSubmenuToggle, subMenuHeight]);

  const renderProfileSection = useCallback(() => {
    if (!isAuthenticated || !user) {
      return (
        <div className="mt-auto p-4 mx-3 mb-6 bg-[#1e293b] rounded-xl border border-slate-700">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-lg bg-[#334155] border border-slate-600 flex items-center justify-center text-xs font-bold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            {(isExpanded || isHovered || isMobileOpen) && (
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-bold truncate">Guest User</span>
                <span className="text-[10px] text-slate-400">Please sign in</span>
              </div>
            )}
          </div>
        </div>
      );
    }

    const roleColors: Record<string, string> = {
      admin: 'text-red-400',
      manager: 'text-purple-400',
      staff: 'text-blue-400',
      user: 'text-green-400',
    };

    const userRoleColor = roleColors[user.role] || 'text-slate-400';
    const roleDisplayNames: Record<string, string> = {
      admin: 'Administrator',
      manager: 'Manager',
      staff: 'Staff',
      user: 'User',
    };

    return (
      <div className="mt-auto p-4 mx-3 mb-6 bg-[#1e293b] rounded-xl border border-slate-700">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-lg bg-[#334155] border border-slate-600 flex items-center justify-center text-xs font-bold">
            {user.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          {(isExpanded || isHovered || isMobileOpen) && (
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-bold truncate">{user.name || 'User'}</span>
              <span className={`text-[10px] uppercase ${userRoleColor} font-semibold`}>
                {roleDisplayNames[user.role] || user.role}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }, [isAuthenticated, user, isExpanded, isHovered, isMobileOpen]);

  return (
    <aside
      className={`fixed top-0 left-0 z-50 h-screen bg-[#0f172a] text-white border-r border-slate-800 
        transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) shadow-2xl
        ${isExpanded || isMobileOpen || isHovered ? "w-[210px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* LOGO Section */}
      <div className="h-24 flex items-center px-6 mb-2">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-[#6366f1] rounded flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <span className="font-bold text-white">S</span>
          </div>
          {(isExpanded || isHovered || isMobileOpen) && (
            <div>
               <h1 className="text-lg font-bold leading-none tracking-tight">System</h1>
               <p className="text-[10px] text-[#818cf8] uppercase tracking-widest font-semibold mt-1">Admin Panel</p>
            </div>
          )}
        </Link>
      </div>

      <div className="flex flex-col h-[calc(100vh-120px)] overflow-y-auto no-scrollbar scroll-smooth">
        <nav className="py-2">
          {renderMenuItems(filteredMainItems, "main")}
          
          <div className="px-6 my-4">
            {(isExpanded || isHovered || isMobileOpen) && (
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[2px]">Applications</p>
            )}
          </div>
          
          {renderMenuItems(filteredOthersItems, "others")}
        </nav>

        {renderProfileSection()}
      </div>
    </aside>
  );
};

export default AppSidebar;