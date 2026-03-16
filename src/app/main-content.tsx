"use client";

import { useState } from "react";
import { FileNode } from "@/lib/file-system";

const DEFAULT_FILES: Record<string, FileNode> = {
  "/App.jsx": {
    type: "file",
    name: "App.jsx",
    path: "/App.jsx",
    content: `const partidos = [
  { equipos: "Árabe Unido vs. Tauro FC",        mercado: "Victoria Árabe Unido", cuota: 2.15 },
  { equipos: "Sporting SM vs. CAI",             mercado: "+2.5 goles",           cuota: 1.65 },
  { equipos: "San Francisco FC vs. Chorrillo",  mercado: "Ambos marcan: No",     cuota: 1.80 },
];

const monto = 50;
const cuotaTotal = partidos.reduce((acc, p) => acc * p.cuota, 1);
const ganancia = (monto * cuotaTotal).toFixed(2);

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-8">
      <div className="bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-8 w-full max-w-md shadow-2xl">

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight leading-none">Próximo Parlay</h2>
            <p className="text-slate-400 text-xs mt-0.5">Análisis de la liga para mañana</p>
          </div>
        </div>

        <div className="space-y-1 mb-6">
          {partidos.map((p, i) => (
            <div key={i} className="flex justify-between items-center py-3 border-b border-white/5 last:border-0">
              <div>
                <p className="text-slate-200 text-sm font-medium">{p.equipos}</p>
                <span className="inline-block mt-1 text-xs bg-slate-700/60 text-slate-400 rounded px-2 py-0.5">{p.mercado}</span>
              </div>
              <span className="text-emerald-400 font-bold text-sm ml-4 shrink-0">{p.cuota.toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center bg-emerald-500/10 rounded-xl px-4 py-3 mb-4">
          <span className="text-slate-300 text-sm font-medium">Cuota total</span>
          <span className="text-emerald-400 text-lg font-bold">{cuotaTotal.toFixed(2)}x</span>
        </div>

        <div className="flex justify-between items-center bg-white/5 rounded-xl px-4 py-3 mb-5">
          <span className="text-slate-400 text-sm">Posible ganancia</span>
          <span className="text-white font-bold text-base">\${ganancia}</span>
        </div>

        <button className="w-full bg-green-500 hover:bg-green-400 active:scale-95 transition-all text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-green-500/20">
          Apostar ahora — \$50.00
        </button>

      </div>
    </div>
  );
}`,
  },
};
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { FileSystemProvider } from "@/lib/contexts/file-system-context";
import { ChatProvider } from "@/lib/contexts/chat-context";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { FileTree } from "@/components/editor/FileTree";
import { CodeEditor } from "@/components/editor/CodeEditor";
import { PreviewFrame } from "@/components/preview/PreviewFrame";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HeaderActions } from "@/components/HeaderActions";

interface MainContentProps {
  user?: {
    id: string;
    email: string;
  } | null;
  project?: {
    id: string;
    name: string;
    messages: any[];
    data: any;
    createdAt: Date;
    updatedAt: Date;
  };
}

export function MainContent({ user, project }: MainContentProps) {
  const [activeView, setActiveView] = useState<"preview" | "code">("preview");

  return (
    <FileSystemProvider initialData={DEFAULT_FILES}>
      <ChatProvider projectId={project?.id} initialMessages={project?.messages}>
        <div className="h-screen w-screen overflow-hidden bg-neutral-50">
          <ResizablePanelGroup direction="horizontal" className="h-full">
            {/* Left Panel - Chat */}
            <ResizablePanel defaultSize={35} minSize={25} maxSize={50}>
              <div className="h-full flex flex-col bg-white">
                {/* Chat Header */}
                <div className="h-14 flex items-center px-6 border-b border-neutral-200/60">
                  <h1 className="text-lg font-semibold text-neutral-900 tracking-tight">React Component Generator</h1>
                </div>

                {/* Chat Content */}
                <div className="flex-1 overflow-hidden">
                  <ChatInterface />
                </div>
              </div>
            </ResizablePanel>

            <ResizableHandle className="w-[1px] bg-neutral-200 hover:bg-neutral-300 transition-colors" />

            {/* Right Panel - Preview/Code */}
            <ResizablePanel defaultSize={65}>
              <div className="h-full flex flex-col bg-white">
                {/* Top Bar */}
                <div className="h-14 border-b border-neutral-200/60 px-6 flex items-center justify-between bg-neutral-50/50">
                  <Tabs
                    value={activeView}
                    onValueChange={(v) =>
                      setActiveView(v as "preview" | "code")
                    }
                  >
                    <TabsList className="bg-white/60 border border-neutral-200/60 p-0.5 h-9 shadow-sm">
                      <TabsTrigger value="preview" className="data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm text-neutral-600 px-4 py-1.5 text-sm font-medium transition-all">Preview</TabsTrigger>
                      <TabsTrigger value="code" className="data-[state=active]:bg-white data-[state=active]:text-neutral-900 data-[state=active]:shadow-sm text-neutral-600 px-4 py-1.5 text-sm font-medium transition-all">Code</TabsTrigger>
                    </TabsList>
                  </Tabs>
                  <HeaderActions user={user} projectId={project?.id} />
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden bg-neutral-50">
                  {activeView === "preview" ? (
                    <div className="h-full bg-white">
                      <PreviewFrame />
                    </div>
                  ) : (
                    <ResizablePanelGroup
                      direction="horizontal"
                      className="h-full"
                    >
                      {/* File Tree */}
                      <ResizablePanel
                        defaultSize={30}
                        minSize={20}
                        maxSize={50}
                      >
                        <div className="h-full bg-neutral-50 border-r border-neutral-200">
                          <FileTree />
                        </div>
                      </ResizablePanel>

                      <ResizableHandle className="w-[1px] bg-neutral-200 hover:bg-neutral-300 transition-colors" />

                      {/* Code Editor */}
                      <ResizablePanel defaultSize={70}>
                        <div className="h-full bg-white">
                          <CodeEditor />
                        </div>
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  )}
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </ChatProvider>
    </FileSystemProvider>
  );
}
