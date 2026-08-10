import React, { useState } from 'react';
import { MessageSquare, Pin, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DiarioMuralPost, InternalNotification, Worker, Course, MineducEnrollmentEntry, UserRole } from '../types';
import DiarioMural from './DiarioMural';
import NotificacionesInternas from './NotificacionesInternas';

interface MensajeriaModuloProps {
  // Roles & User
  activeRole: string;
  currentUserId: string;
  currentUserName: string;
  initialSubTab?: 'mural' | 'interna';

  // Diario Mural States
  diarioMuralPosts: DiarioMuralPost[];
  setDiarioMuralPosts: React.Dispatch<React.SetStateAction<DiarioMuralPost[]>>;

  // Notificaciones States
  internalNotifications: InternalNotification[];
  setInternalNotifications: React.Dispatch<React.SetStateAction<InternalNotification[]>>;
  workers: Worker[];
  courses: Course[];
  enrollmentList: MineducEnrollmentEntry[];
}

export default function MensajeriaModulo({
  activeRole,
  currentUserId,
  currentUserName,
  initialSubTab,
  diarioMuralPosts,
  setDiarioMuralPosts,
  internalNotifications,
  setInternalNotifications,
  workers,
  courses,
  enrollmentList
}: MensajeriaModuloProps) {
  const [activeSubTab, setActiveSubTab] = React.useState<'mural' | 'interna'>('mural');

  React.useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  return (
    <div className="space-y-6" id="mensajeria-modulo-container">
      {/* Module Header card */}
      <div className="bg-slate-100 border border-violet-200 border-l-4 border-l-violet-600 text-slate-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-slate-200 text-slate-750 border border-slate-300 rounded-full inline-block">
              Centro de Comunicación Unificada
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            📢 Mensajería & Diario Mural
          </h1>
          <p className="text-slate-600 text-xs">
            Gestión centralizada de la comunicación escolar. Publique en el mural comunitario, envíe comunicados, asigne citaciones o despache alertas institucionales.
          </p>
        </div>

        {/* Tab Selection Row */}
        <div className="bg-slate-200/80 p-1 rounded-xl border border-slate-300/80 flex shadow-inner gap-1">
          <button
            id="tab-mural-btn"
            onClick={() => setActiveSubTab('mural')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'mural'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
            <span>Diario Mural</span>
          </button>

          <button
            id="tab-notificaciones-btn"
            onClick={() => setActiveSubTab('interna')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'interna'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Mensajería Interna</span>
          </button>
        </div>
      </div>

      {/* Embedded Component Views based on selected subtab */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs min-h-[500px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSubTab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="w-full"
          >
            {activeSubTab === 'mural' && (
              <div id="comms-diario-mural-wrapper" className="p-3">
                <div className="mb-4 bg-indigo-50 border border-indigo-150 p-4 rounded-xl text-xs text-indigo-900 leading-relaxed text-left">
                  <strong>💡 Diario Mural Comunitario:</strong> Esta sección está destinada a la publicación libre de eventos, talleres, talleres extraescolares, logros deportivos y novedades generales del establecimiento. Los profesores, directivos y el sostenedor poseen atribuciones de escritura e indexación de fotografías ilustrativas.
                </div>
                <DiarioMural
                  posts={diarioMuralPosts}
                  setPosts={setDiarioMuralPosts}
                  activeRole={activeRole}
                  currentUserId={currentUserId}
                  currentUserName={currentUserName}
                />
              </div>
            )}

            {activeSubTab === 'interna' && (
              <div id="comms-mensajeria-interna-wrapper" className="p-3">
                <NotificacionesInternas
                  notifications={internalNotifications}
                  setNotifications={setInternalNotifications}
                  workers={workers}
                  courses={courses}
                  students={enrollmentList}
                  activeRole={activeRole}
                  currentUserId={currentUserId}
                  currentUserName={currentUserName}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
