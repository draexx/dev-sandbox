import { useState } from 'react';
import { CryptoTool } from './components/CryptoTool';
import { EncoderTool } from './components/EncoderTool';
import { JsonTool } from './components/JsonTool';
import { JwtTool } from './components/JwtTool';
import { Sidebar } from './components/Sidebar';
import type { ToolId } from './types/devtools';

export function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('json');

  return (
    <div className="flex min-h-screen flex-col bg-terminal text-slate-100 md:flex-row">
      <Sidebar activeTool={activeTool} onSelectTool={setActiveTool} />
      <main className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="mx-auto max-w-5xl rounded border border-border bg-surface p-5 shadow-2xl sm:p-7">
          <div hidden={activeTool !== 'json'}>
            <JsonTool />
          </div>
          <div hidden={activeTool !== 'jwt'}>
            <JwtTool />
          </div>
          <div hidden={activeTool !== 'base64'}>
            <EncoderTool />
          </div>
          <div hidden={activeTool !== 'hash'}>
            <CryptoTool />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
