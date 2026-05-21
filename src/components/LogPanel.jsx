import React, { useEffect, useRef } from 'react';
import { Terminal, Trash2 } from 'lucide-react';

export default function LogPanel({ logs = [], onClearLogs }) {
  const terminalContainerRef = useRef(null);

  // Tự động cuộn xuống dưới cùng trong khung log khi có log mới
  useEffect(() => {
    if (terminalContainerRef.current) {
      terminalContainerRef.current.scrollTop = terminalContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="mono-card p-6 flex flex-col h-full min-h-[300px]">
      {/* Header Panel */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-100">
        <div className="flex items-center gap-2">
          <Terminal size={15} className="text-zinc-400" />
          <span className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">
            Nhật ký hệ thống (Logs)
          </span>
        </div>
        
        {onClearLogs && (
          <button
            onClick={onClearLogs}
            className="text-zinc-400 hover:text-black transition-colors duration-200"
            title="Xóa nhật ký"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

      {/* Terminal View */}
      <div 
        ref={terminalContainerRef}
        className="flex-1 bg-zinc-50 p-4 rounded border border-zinc-200 font-mono-data text-xs overflow-y-auto max-h-[190px] select-text"
      >
        {logs.length === 0 ? (
          <div className="text-zinc-400 italic">Chưa có bản ghi nào được ghi nhận.</div>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => {
              // Highlight các từ khóa khác nhau
              const isHighlight = log.message.includes('ON') || log.message.includes('bật') || log.message.includes('enabled');
              const isModeChange = log.message.includes('Auto') || log.message.includes('Manual') || log.message.includes('chế độ');
              
              let textColor = 'text-zinc-600';
              if (isHighlight) textColor = 'text-zinc-950 font-bold';
              else if (isModeChange) textColor = 'text-zinc-800 font-semibold';

              return (
                <div key={log.id} className="leading-relaxed flex items-start gap-2">
                  <span className="text-zinc-400 select-none">[{log.time}]</span>
                  <span className={textColor}>{log.message}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
