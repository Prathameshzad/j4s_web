"use client"

import * as React from "react"
import {
  Command,
  User,
  LogOut,
  ChevronRight,
  MoreHorizontal,
  GraduationCap,
  Briefcase,
  Users,
  Check,
  ChevronsUpDown,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton as OriginalSidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  Avatar,
  AvatarFallback,
  AvatarImage,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  useSidebar,
} from "@/component/ui/CustomUI"
import { useAuth } from "@/app/context/AuthContext"

import { getMediaUrl } from "@/utils/media"

const SidebarMenuButton = OriginalSidebarMenuButton as any;
import { useRouter, usePathname } from "next/navigation"
import { NAV_ITEMS } from "@/utils/navigation"
import { useFeatures } from "@/app/context/FeatureContext"
import { featureForPath } from "@/utils/features"

// Mobile shows roles as words, not codes.
const roleLabel = (role?: string) => ({ STUDENT: "Student", STAFF: "Teacher", PARENT: "Parent", INSTITUTE: "Institute" } as Record<string, string>)[role || ""] || role || "";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, logout, selectedRole, selectedProfile, switchProfile, displayName } = useAuth()
  const { has } = useFeatures()
  const router = useRouter()
  const pathname = usePathname()
  const { open, isMobile, isHovered } = useSidebar()
  const showLabel = isMobile || open || isHovered

  const roleIcons: Record<string, any> = {
    STUDENT: GraduationCap,
    STAFF: Briefcase,
    PARENT: Users,
  }

  const ActiveRoleIcon = roleIcons[selectedRole] || GraduationCap

  const handleLogout = async () => {
    await logout()
    router.push("/login")
  }

  if (!user) return null;

  // Same rule as the mobile app: the portal switcher only appears when there is something to switch to.
  const canSwitch = (user.availableProfiles?.length || 0) > 1;

  const avatarUrl = getMediaUrl(user.avatar || user.avatarUrl || user.profileImage);
  const userInitial = displayName ? displayName.charAt(0).toUpperCase() : (user.name ? user.name.charAt(0).toUpperCase() : 'U');

  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-sidebar-border/50 pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger 
                render={
                  <SidebarMenuButton 
                    size="lg" 
                    className="w-full bg-brand-soft hover:bg-brand-tint transition-colors duration-200 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <div className={`flex aspect-square size-10 items-center justify-center rounded-xl bg-brand text-white shrink-0`}>
                      <ActiveRoleIcon className="size-5" />
                    </div>
                    {showLabel && (
                      <div className="flex flex-col flex-1 text-left leading-tight ml-2 animate-in fade-in duration-300 min-w-0 overflow-hidden">
                        <span className="truncate font-bold text-ink capitalize text-[15px]">
                          {roleLabel(selectedRole) || 'Select role'}
                        </span>
                        <span className="truncate text-xs font-medium text-muted-ink">
                          {canSwitch ? 'Tap to switch portal' : 'Your portal'}
                        </span>
                      </div>
                    )}
                    {showLabel && canSwitch && <ChevronsUpDown className="ml-auto size-4 text-primary/40 animate-in fade-in duration-300 shrink-0" />}
                  </SidebarMenuButton>
                }
              />
              {canSwitch && (
              <DropdownMenuContent
                className="absolute left-0 top-full mt-2 w-full min-w-64 rounded-2xl border border-line-strong shadow-lg p-2 bg-white z-50"
                align="start"
                sideOffset={10}
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-3 py-2 text-xs font-bold text-muted-ink">
                    Switch Portal
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-muted/50 mb-2" />
                  {user.availableProfiles?.map((profile: any, index: number) => {
                    const RoleIcon = roleIcons[profile.role] || GraduationCap;
                    const isActive = selectedProfile?.role === profile.role && selectedProfile?.instituteId === profile.instituteId && selectedProfile?.userId === profile.userId;
                    
                    return (
                      <DropdownMenuItem
                        key={`${profile.role}-${profile.instituteId}-${index}`}
                        onClick={() => switchProfile(profile)}
                        className={`flex flex-col items-start gap-1 rounded-xl px-3 py-3 transition-all duration-200 mb-1.5 cursor-pointer ${
                          isActive 
                            ? "bg-brand-soft text-ink border border-brand-tint" 
                            : "bg-white border border-line hover:bg-surface-alt text-ink-soft"
                        }`}
                      >
                        <div className="flex w-full items-center gap-3">
                          <div className={`flex size-8 items-center justify-center rounded-lg shrink-0 ${
                            isActive ? "bg-brand text-white" : "bg-brand-soft text-brand"
                          }`}>
                            <RoleIcon className="size-4" />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className={`text-sm font-bold tracking-tight text-ink`}>
                              {roleLabel(profile.role)}
                            </span>
                            <span className={`text-[10px] font-medium truncate ${"text-muted-ink"}`}>
                              {profile.instituteName || "Default Institute"}
                            </span>
                          </div>
                          {isActive && <Check className="ml-auto size-4 text-brand shrink-0" />}
                        </div>
                        {profile.name && profile.name !== user.name && (
                           <span className={`text-[10px] font-semibold pl-11 truncate w-full text-left ${"text-muted-ink"}`}>
                             As: {profile.name}
                           </span>
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuGroup>
              </DropdownMenuContent>
              )}
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-xs font-bold text-faint">Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {/* Menu items for this role, minus features the admin has not switched on for the school */}
              {NAV_ITEMS.filter(item => item.roles.includes(selectedRole) && has(featureForPath(item.href))).map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton 
                    render={<a href={item.href} />}
                    tooltip={item.label} 
                    isActive={pathname === item.href}
                    className="group/menu-btn h-10 transition-all duration-200 hover:bg-surface-alt active:scale-[0.98] data-[active=true]:bg-brand-soft data-[active=true]:text-ink"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className={`size-5 shrink-0 ${pathname === item.href ? 'text-brand' : 'text-muted-ink'}`} />
                      {showLabel && <span className="font-bold tracking-tight animate-in fade-in duration-300">{item.label}</span>}
                    </div>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel className="px-2 text-xs font-bold text-faint">Personal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={() => router.push("/dashboard/myprofile")}
                  tooltip="Profile" 
                  className="h-10 hover:bg-surface-alt active:scale-[0.98] transition-colors"
                  isActive={pathname === "/dashboard/myprofile"}
                >
                  <div className="flex items-center gap-3">
                    <User className={`size-5 shrink-0 ${pathname === "/dashboard/myprofile" ? 'text-brand' : 'text-muted-ink'}`} />
                    {showLabel && <span className="font-bold tracking-tight animate-in fade-in duration-300">My Profile</span>}
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg border border-line shrink-0">
                      <AvatarImage src={avatarUrl} alt={displayName} />
                      <AvatarFallback className="bg-brand text-white font-bold uppercase">{userInitial}</AvatarFallback>
                    </Avatar>
                    {showLabel && (
                      <div className="grid flex-1 text-left text-sm leading-tight animate-in fade-in duration-300 min-w-0 overflow-hidden">
                        <span className="truncate font-bold tracking-tight">{displayName}</span>
                        <span className="truncate text-xs text-muted-ink capitalize font-medium">
                          {selectedRole === 'STAFF' && user.staffRoles?.length > 0 
                            ? user.staffRoles.join(', ') 
                            : roleLabel(selectedRole)}
                        </span>
                      </div>
                    )}
                    {showLabel && <MoreHorizontal className="ml-auto size-4 text-muted-foreground animate-in fade-in duration-300 shrink-0" />}
                  </SidebarMenuButton>
                }
              />
              <DropdownMenuContent
                className="absolute left-0 bottom-full mb-3 w-full min-w-[220px] rounded-2xl border border-line-strong shadow-lg p-2 bg-white dark:bg-slate-900 z-50"
                align="start"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="p-2 font-normal">
                    <div className="flex items-center gap-3 text-left">
                      <Avatar className="h-9 w-9 rounded-xl border border-primary/20 shrink-0">
                        <AvatarImage src={avatarUrl} alt={displayName} />
                        <AvatarFallback className="bg-brand text-white font-bold text-xs">{userInitial}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0 overflow-hidden">
                        <span className="truncate font-bold text-sm text-ink dark:text-white leading-tight">{displayName}</span>
                        <span className="truncate text-[11px] font-medium text-slate-400 leading-tight">{user.email}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  
                  <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800 my-1.5" />
                  
                  <DropdownMenuItem 
                    onClick={() => router.push("/dashboard/myprofile")}
                    className="rounded-xl py-2.5 px-3 font-bold text-xs text-slate-700 dark:text-slate-200 hover:bg-surface-alt hover:text-ink cursor-pointer transition-all flex items-center gap-2"
                  >
                    <User className="size-4 text-slate-400" />
                    Account Profile
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800 my-1.5" />
                  
                  <DropdownMenuItem 
                    onClick={handleLogout}
                    className="rounded-xl py-2.5 px-3 font-bold text-xs text-red-600 bg-red-50/80 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 focus:bg-red-100 focus:text-red-700 cursor-pointer transition-all border border-red-100 dark:border-red-900/30 flex items-center group gap-2"
                  >
                    <LogOut className="size-4 transition-transform group-hover:-translate-x-0.5" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
