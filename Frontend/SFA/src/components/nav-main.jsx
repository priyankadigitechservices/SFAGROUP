import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function NavMain({ navItems }) {
  const location = useLocation();
  const pathname = location.pathname;

  const [expandedItems, setExpandedItems] = useState(() => {
    // Determine which items should be initially expanded based on active pathname
    const initial = {};
    navItems.forEach(item => {
      if (item.submenu && item.submenu.some(sub => pathname === sub.href)) {
        initial[item.title] = true;
      }
    });
    return initial;
  });

  const toggleSubmenu = (title) => {
    setExpandedItems((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const isActive = (href) => {
    return pathname === href;
  };

  return (
    <SidebarGroup>
      <SidebarMenu className="space-y-1">
        {navItems.map((item, index) => {
          if (item.type === "label") {
            return (
              <SidebarGroupLabel 
                key={`label-${index}`} 
                className="px-2 py-4 h-auto text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mt-6 first:mt-2 mb-1 cursor-default opacity-80"
              >
                {item.title}
              </SidebarGroupLabel>
            );
          }

          return (
            <SidebarMenuItem key={item.title}>
              {item.submenu ? (
                <Collapsible
                  open={expandedItems[item.title]}
                  onOpenChange={() => toggleSubmenu(item.title)}
                >
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                      className={cn(
                        "w-full transition-all duration-200",
                        isActive(item.href)
                          ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/40"
                          : "hover:bg-gray-100 dark:hover:bg-gray-800"
                      )}
                    >
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      <span className="flex-1 text-left">{item.title}</span>
                      <ChevronRight
                        className={cn(
                          "h-4 w-4 transition-transform duration-200",
                          expandedItems[item.title] ? "rotate-90" : ""
                        )}
                      />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub className="ml-0 border-l-2 border-gray-200 dark:border-gray-700 pl-4 mt-1">
                      {item.submenu.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            asChild
                            className={cn(
                              "transition-all duration-200",
                              isActive(subItem.href)
                                ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-medium"
                                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
                            )}
                          >
                            <Link to={subItem.href}>
                              <span>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              ) : (
                <SidebarMenuButton
                  asChild
                  className={cn(
                    "transition-all duration-200",
                    isActive(item.href)
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/40 font-medium"
                      : "hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  <Link to={item.href}>
                    <item.icon className="h-5 w-5 flex-shrink-0" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
