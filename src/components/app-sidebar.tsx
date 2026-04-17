import React from "react";
import { Link, useLocation } from "react-router-dom";
import { MessageSquare, Users, Book, LogOut, ShieldCheck } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { useAppStore } from "@/store/useAppStore";
const COMMUNITIES = [
  { id: "pm-ops", name: "PM & Ops" },
  { id: "coder", name: "Coder" },
  { id: "finance", name: "Finance" },
  { id: "field-prod", name: "Field & Prod" },
  { id: "seo-mktg", name: "SEO & Mktg" },
  { id: "ui-ux", name: "UI/UX" },
  { id: "legal", name: "Legal" },
  { id: "data", name: "Data" },
];
export function AppSidebar(): JSX.Element {
  const location = useLocation();
  const logout = useAppStore(s => s.logout);
  const currentUser = useAppStore(s => s.currentUser);
  return (
    <Sidebar className="border-r-2 border-black bg-white">
      <SidebarHeader className="border-b-2 border-black p-4">
        <div className="flex items-center gap-2">
          <div className="size-8 bg-blue-600 border-2 border-black" />
          <span className="font-black text-xl tracking-tighter uppercase italic">TeamFriend</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname === "/global"}>
                <Link to="/global" className="font-bold uppercase tracking-tight">
                  <MessageSquare className="size-4" /> <span>Global Chat</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname === "/diary"}>
                <Link to="/diary" className="font-bold uppercase tracking-tight">
                  <Book className="size-4" /> <span>Knowledge Vault</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-black font-black uppercase text-xs px-2">Communities</SidebarGroupLabel>
          <SidebarMenu>
            {COMMUNITIES.map((comm) => (
              <SidebarMenuItem key={comm.id}>
                <SidebarMenuButton asChild isActive={location.pathname === `/community/${comm.id}`}>
                  <Link to={`/community/${comm.id}`} className="font-bold text-sm">
                    <Users className="size-4" /> <span>{comm.name}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t-2 border-black p-4 bg-zinc-50">
        <div className="flex flex-col gap-2">
          {currentUser && (
            <div className="flex items-center gap-2 px-2 py-1 bg-white border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <ShieldCheck className="size-4 text-green-600" />
              <span className="text-xs font-bold truncate">{currentUser.name || currentUser.email}</span>
            </div>
          )}
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-2 py-1 hover:bg-red-50 text-red-600 font-bold text-xs uppercase transition-colors"
          >
            <LogOut className="size-4" /> <span>Exit System</span>
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}