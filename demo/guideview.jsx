import React, { useState } from 'react';
import { Button } from 'deskui/Button';
import { GUIDE } from './guide.js';

export default function Guide() {
  const [copied, setCopied] = useState(null);
  return (
    <div className="p-4 overflow-auto">
      <div className="max-w-3xl mx-auto flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-bold m-0">Memakai DeskUI</h2>
          <p className="text-dui-muted mt-1 mb-0">DeskUI adalah library komponen React 18 dengan Tailwind CSS v4. Semua komponen ada di paket kode sumber (folder <code>src/</code>).</p>
        </div>
        {GUIDE.map((s, i) => (
          <section key={i} className="flex flex-col gap-1.5">
            <h3 className="m-0 text-sm font-semibold">{s.title}</h3>
            {s.text && <p className="m-0 text-dui-muted">{s.text}</p>}
            {s.code && (
              <div className="relative">
                <pre className="m-0 p-3 pr-20 rounded-dui bg-dui-surface-2 border border-dui-border text-xs leading-relaxed overflow-x-auto"><code>{s.code}</code></pre>
                <Button size="sm" icon={copied === i ? 'check' : 'copy'} className="absolute! top-2 right-2"
                  onClick={async () => { try { await navigator.clipboard.writeText(s.code); setCopied(i); setTimeout(() => setCopied(null), 1400); } catch { /* ditolak */ } }}>
                  {copied === i ? 'Tersalin' : 'Salin'}
                </Button>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
