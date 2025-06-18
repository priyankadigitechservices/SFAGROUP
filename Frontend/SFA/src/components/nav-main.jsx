import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react"; // Assuming you're using Lucide for the icon
import { cn } from "@/lib/utils"; // Assuming this is a classnames utility

export function NavMain({ navItems }) {
  const location = useLocation();
  const pathname = location.pathname;

  const [expandedItems, setExpandedItems] = useState({});

  const toggleSubmenu = (title) => {
    setExpandedItems((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const isActive = (href) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <SidebarGroup>
      {/* <SidebarGroupLabel>Railway SFA Panel</SidebarGroupLabel> */}
      <SidebarMenu className="space-y-1">
        {navItems.map((item) => (
          <div key={item.title} className="space-y-1">
            {item.submenu ? (
              <>
                <button
                  onClick={() => toggleSubmenu(item.title)}
                  className={cn(
                    "flex items-center w-full px-3 py-2 text-sm font-medium rounded-md group",
                    isActive(item.href)
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  )}
                >
                  <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  <span className="flex-1 text-left">{item.title}</span>
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 transition-transform",
                      expandedItems[item.title] ? "rotate-90" : ""
                    )}
                  />
                </button>
                {expandedItems[item.title] && (
                  <div className="ml-6 space-y-1 mt-1">
                    {item.submenu.map((subItem) => (
                      <Link
                        key={subItem.title}
                        to={subItem.href} // ✅ changed href to to
                        className={cn(
                          "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                          isActive(subItem.href)
                            ? "bg-blue-50 text-blue-700"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )}
                      >
                        <span className="ml-1">{subItem.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <Link
                to={item.href} // ✅ changed href to to
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                  isActive(item.href)
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                <span>{item.title}</span>
              </Link>
            )}
          </div>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
