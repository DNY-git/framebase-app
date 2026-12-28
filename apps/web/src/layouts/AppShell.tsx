import { Outlet } from 'react-router-dom';
import { BubbleNav } from './BubbleNav';
import { TopNav } from './TopNav';
import { MobileBubbleNav } from './MobileBubbleNav';
import { AiAssistantPanel } from '../features/ai/AiAssistantPanel';
import { useAuthStore } from '../stores/auth-store';
import { useSidebarStore } from '../stores/sidebar-store';

export function AppShell() {
  const token = useAuthStore((s) => s.token);
  const collapsed = useSidebarStore((s) => s.collapsed);

  return (
    <section className="workspace" data-collapsed={collapsed}>
      <BubbleNav />
      <TopNav />
      <main>
        <Outlet context={{ token }} />
      </main>
      <MobileBubbleNav />
      <AiAssistantPanel />
    </section>
  );
}
