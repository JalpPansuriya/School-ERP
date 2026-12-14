import {
  BarChart3,
  BookOpen,
  CalendarDays,
  History,
  LayoutDashboard,
  Send,
  Settings,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from '@/types';

export interface NavItem {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  roles: Role[];
  group: 'main' | 'secondary';
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    roles: ['admin', 'staff'],
    group: 'main',
  },
  {
    id: 'students',
    label: 'Students',
    to: '/students',
    icon: Users,
    roles: ['admin', 'staff'],
    group: 'main',
  },
  {
    id: 'attendance',
    label: 'Attendance',
    to: '/attendance',
    icon: CalendarDays,
    roles: ['admin', 'staff'],
    group: 'main',
  },
  {
    id: 'homework',
    label: 'Homework & Marks',
    to: '/homework',
    icon: BookOpen,
    roles: ['admin', 'staff'],
    group: 'main',
  },
  {
    id: 'send-message',
    label: 'Send Message',
    to: '/messages/send',
    icon: Send,
    roles: ['admin', 'staff'],
    group: 'main',
  },
  {
    id: 'message-history',
    label: 'Message History',
    to: '/messages',
    icon: History,
    roles: ['admin', 'staff'],
    group: 'main',
  },
  {
    id: 'reports',
    label: 'Reports',
    to: '/reports',
    icon: BarChart3,
    roles: ['admin', 'staff'],
    group: 'main',
  },
  {
    id: 'settings',
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    roles: ['admin'],
    group: 'secondary',
  },
];
