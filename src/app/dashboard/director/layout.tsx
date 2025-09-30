
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  BookOpen,
  ChevronDown,
  GraduationCap,
  Home,
  LogOut,
  MessageCircle,
  Settings,
  User,
  UserPlus,
  Users,
  Calendar,
} from 'lucide-react';
import { useContext, useEffect, useState } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { NotificationsContext } from '@/context/NotificationsContext';

export default function DirectorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { notifications } = useContext(NotificationsContext);
  const [hasNewNotifications, setHasNewNotifications] = useState(false);

  useEffect(() => {
    if (notifications.length > 0) {
      setHasNewNotifications(true);
    }
  }, [notifications]);

  const menuItems = [
    { href: '/dashboard/director', icon: <Home />, label: 'Panel de control', tooltip: 'Panel de control', exact: true },
    { href: '/dashboard/director/enroll', icon: <UserPlus />, label: 'Inscribir Alumnos', tooltip: 'Inscribir Alumnos' },
    { href: '/dashboard/director/students', icon: <Users />, label: 'Estudiantes', tooltip: 'Estudiantes' },
    { href: '/dashboard/director/teachers', icon: <User />, label: 'Profesores', tooltip: 'Gestionar Profesores' },
    { href: '/dashboard/director/grades', icon: <GraduationCap />, label: 'Grados', tooltip: 'Gestionar Grados y Cursos' },
    { href: '/dashboard/director/courses', icon: <BookOpen />, label: 'Cursos', tooltip: 'Cursos' },
    { href: '/dashboard/director/calendar', icon: <Calendar />, label: 'Calendario Escolar', tooltip: 'Calendario Escolar' },
    { href: '/dashboard/director/messages', icon: <MessageCircle />, label: 'Mensajes', tooltip: 'Mensajes' },
    { href: '/dashboard/director/notifications', icon: <Bell />, label: 'Notificaciones', tooltip: 'Notificaciones' },
  ]

  return (
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader className="p-4">
            <Link href="/dashboard/director" className="flex items-center gap-3">
              <div className="rounded-lg bg-primary p-2 text-primary-foreground">
                <GraduationCap className="h-7 w-7" />
              </div>
              <span className="text-lg font-semibold">Escuela Los Arrozales</span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton href={item.href} tooltip={item.tooltip} isActive={item.exact ? pathname === item.href : pathname.startsWith(item.href)}>
                    {item.icon}
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-auto w-full justify-start gap-3 p-2">
                      <Avatar className="h-9 w-9">
                          <AvatarImage src="https://placehold.co/100x100.png" alt="Usuario" data-ai-hint="user avatar" />
                          <AvatarFallback>D</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col items-start text-left">
                          <p className="font-medium">Director</p>
                          <p className="text-xs text-muted-foreground">director@email.com</p>
                      </div>
                      <ChevronDown className="ml-auto h-4 w-4" />
                  </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 mb-2" align="end">
                  <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                      <User className="mr-2 h-4 w-4" />
                      <span>Perfil</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Configuración</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                      <LogOut className="mr-2 h-4 w-4" />
                      <Link href="/login">Cerrar sesión</Link>
                  </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden" />
              <h1 className="text-xl font-semibold">Portal del Director</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard/director/notifications" onClick={() => setHasNewNotifications(false)}>
                <Button variant="outline" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {hasNewNotifications && (
                    <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500" />
                  )}
                </Button>
              </Link>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
  );
}
