import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { ProjectSidebar } from './ProjectSidebar';
import { AssistantDrawer, AssistantToggle } from './AssistantDrawer';

export function ProjectLayout() {
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      <ProjectSidebar />
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
        <AssistantDrawer
          isOpen={assistantOpen}
          onClose={() => setAssistantOpen(false)}
        />
      </div>
      {!assistantOpen && (
        <AssistantToggle onClick={() => setAssistantOpen(true)} />
      )}
    </div>
  );
}
