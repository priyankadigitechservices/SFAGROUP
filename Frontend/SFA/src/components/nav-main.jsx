import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "react-router-dom";

export function NavMain({ items }) {
  const location = useLocation();
  const currentPath = location.pathname;
 
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Railway SFA Panel</SidebarGroupLabel>
      <SidebarMenu className="space-y-1">
        {items.map((project) => {
          const isActive = currentPath === project.url;
          return (
            <SidebarMenuItem key={project.title}>
              <SidebarMenuButton asChild className="text-base ">
                <button
                  className={`flex p-5 ${
                    isActive ? "text-blue-600 font-semibold bg-blue-100 hover:bg-blue-100" : "text-gray-800"
                  }`}
                >
                  <project.icon
                    style={{ width: 24, height: 24 }}
                    className="mr-2"
                  />
                  <Link to={project.url}>{project.title}</Link>
                </button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
