'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCivic } from '@/context/CivicContext';
import CitizenPortalView from '@/components/citizen/CitizenPortalView';
import AuthorityDashboardView from '@/components/authority/AuthorityDashboardView';

export default function HomePage() {
  const { activeTab } = useCivic();

  return (
    <div className="w-full pb-16">
      <AnimatePresence mode="wait">
        {activeTab === 'citizen' ? (
          <motion.div
            key="citizen-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <CitizenPortalView />
          </motion.div>
        ) : (
          <motion.div
            key="authority-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <AuthorityDashboardView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
