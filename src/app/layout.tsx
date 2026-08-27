import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Kanban Board with MCP Server | AI-Driven Task Management Demo',
  description: 'Enterprise Kanban system seamlessly integrated with Model Context Protocol (MCP) Server for autonomous AI operations and granular permission controls.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-purple-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
