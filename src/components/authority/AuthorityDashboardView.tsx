'use client';

import React from 'react';
import KpiStrip from './KpiStrip';
import GeospatialOperationsMap from './GeospatialOperationsMap';
import TriageQueueTable from './TriageQueueTable';
import InspectorDrawer from './InspectorDrawer';
import DepartmentAnalytics from './DepartmentAnalytics';
import { useCivic } from '@/context/CivicContext';

export default function AuthorityDashboardView() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* KPI Counters */}
      <KpiStrip />

      {/* Operations Geospatial Map */}
      <GeospatialOperationsMap />

      {/* Analytics Charts */}
      <DepartmentAnalytics />

      {/* Triage Queue Table */}
      <TriageQueueTable />

      {/* Slide-over Inspector Drawer */}
      <InspectorDrawer />
    </div>
  );
}
