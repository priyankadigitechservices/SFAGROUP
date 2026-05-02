import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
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
  const { setOpenMobile } = useSidebar();

  const [expandedItems, setExpandedItems] = useState(() => {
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

  const isActive = (href) => pathname === href;

  const isParentActive = (item) => {
    if (!item.submenu) return false;
    return item.submenu.some(sub => pathname === sub.href);
  };

  return (
    <SidebarGroup className="px-0 py-0">
      <SidebarMenu className="space-y-0">
        {navItems.map((item, index) => {
          if (item.type === "label") {
            return (
              <SidebarGroupLabel
                key={`label-${index}`}
                className="px-5 pt-5 pb-1 h-auto text-[9px] font-black tracking-[0.35em] text-slate-400 dark:text-gray-500 cursor-default"
              >
                {item.title}
              </SidebarGroupLabel>
            );
          }

          const active = isActive(item.href);
          const parentActive = isParentActive(item);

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
                        "w-full transition-all duration-200 rounded-none text-[11.5px] font-black tracking-tight h-11 px-5 border-r-[3px]",
                        parentActive
                          ? "bg-slate-100/80 text-[#1a3a6b] border-[#1a3a6b]"
                          : "text-slate-500 hover:bg-slate-50 hover:text-[#1a3a6b] border-transparent dark:text-gray-400 dark:hover:bg-slate-800"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-[18px] w-[18px] flex-shrink-0 transition-colors duration-200",
                          parentActive ? "text-orange-500" : "text-orange-400/70 group-hover:text-orange-500"
                        )}
                      />
                      <span className="flex-1 text-left ml-3">{item.title}</span>
                      <ChevronRight
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200 mr-1",
                          parentActive ? "text-[#1a3a6b]/50" : "text-slate-300",
                          expandedItems[item.title] ? "rotate-90" : ""
                        )}
                      />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub className="ml-0 border-l-0 pl-0 mt-0 space-y-0">
                      {item.submenu.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            asChild
                            className={cn(
                              "transition-all duration-200 rounded-none text-[10.5px] h-10 font-black tracking-tight pl-14 border-r-[3px]",
                              isActive(subItem.href)
                                ? "bg-orange-50/80 text-orange-600 border-orange-500"
                                : "text-slate-400 hover:bg-slate-50 hover:text-slate-600 border-transparent"
                            )}
                          >
                            <Link to={subItem.href} onClick={() => setOpenMobile(false)}>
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
                    "transition-all duration-200 rounded-none text-[11.5px] font-black tracking-tight h-11 px-5 border-r-[3px]",
                    active
                      ? "bg-slate-100/80 text-[#1a3a6b] border-[#1a3a6b]"
                      : "text-slate-500 hover:bg-slate-50 hover:text-[#1a3a6b] border-transparent dark:text-gray-400 dark:hover:bg-slate-800"
                  )}
                >
                  <Link to={item.href} onClick={() => setOpenMobile(false)}>
                    <item.icon
                      className={cn(
                        "h-[18px] w-[18px] flex-shrink-0 transition-colors duration-200",
                        active ? "text-orange-500" : "text-orange-400/70 group-hover:text-orange-500"
                      )}
                    />
                    <span className="ml-3">{item.title}</span>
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
