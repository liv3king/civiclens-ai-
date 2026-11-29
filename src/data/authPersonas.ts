import { CivicUser } from '@/types';

export const DEMO_PERSONAS: CivicUser[] = [
  {
    id: 'user-citizen-01',
    name: 'Priya Sharma',
    email: 'priya.sharma@gmail.com',
    phone: '+91 98450 88214',
    role: 'citizen',
    ward: 'Ward 114 - Indiranagar, Bengaluru',
    badgeId: 'CIT-9921',
    isVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'user-officer-01',
    name: 'Rajesh Verma',
    email: 'rajesh.verma@bbmp.gov.in',
    phone: '+91 98860 12044',
    role: 'authority',
    department: 'Roads & Infrastructure',
    badgeId: 'OFF-4092',
    ward: 'Zone 4 - East Bengaluru',
    isVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'user-admin-01',
    name: 'Dr. Sunita Rao, IAS',
    email: 'sunita.rao@bbmp.gov.in',
    phone: '+91 94480 33910',
    role: 'authority',
    department: 'Chief Zonal Commissioner',
    badgeId: 'ADM-1001',
    ward: 'Central Municipal Headquarters',
    isVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  },
];
