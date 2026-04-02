"use client";

import { useState, useEffect, useRef } from "react";

interface Model {
  name: string;
  size: number;
  modified_at: string;
}

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
}

export default function ModelSelector({
  selectedModel,
  onModelChange,
}: ModelSelectorProps) {
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchModels();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function fetchModels() {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/models");
      const data = await res.json();

      if (data.error) {
        setError(data.error);
        setModels([]);
      } else {
        setModels(data.models || []);
        if (data.models?.length > 0 && !selectedModel) {
          onModelChange(data.models[0].name);
        }
      }
    } catch {
      setError("Failed to connect to the server");
      setModels([]);
    } finally {
      setLoading(false);
    }
  }

  function formatSize(bytes: number): string {
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${gb.toFixed(1)} GB`;
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(0)} MB`;
  }

  return (
    <div ref={dropdownRef} className="relative w-full md:w-auto">
      <div className="group cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <span className="block text-white/50 text-[10px] uppercase tracking-widest mb-2 group-hover:text-white transition-colors duration-300">
          Model
        </span>
        <div className="flex items-center justify-between border-b border-white/20 pb-2 group-hover:border-white transition-colors duration-300 min-w-[200px]">
          <span className="text-white text-sm font-light truncate">
            {loading
              ? "Loading models..."
              : error
                ? "No connection"
                : selectedModel || "Select a model"}
          </span>
          <svg
            className={`w-4 h-4 text-white/70 group-hover:text-white transition-transform duration-200 ml-2 flex-shrink-0 ${isOpen ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-full min-w-[280px] bg-black/80 backdrop-blur-xl border border-white/20 rounded-[2px] z-50 max-h-[300px] overflow-y-auto">
          {error ? (
            <div className="px-4 py-3">
              <p className="text-white/60 text-xs mb-2">{error}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  fetchModels();
                }}
                className="text-[10px] uppercase tracking-widest text-white/80 hover:text-white border border-white/20 px-3 py-1.5 rounded-[2px] transition-colors"
              >
                Retry
              </button>
            </div>
          ) : models.length === 0 ? (
            <div className="px-4 py-3">
              <p className="text-white/60 text-xs">
                No models found. Pull a model first:
              </p>
              <code className="text-white/80 text-xs mt-1 block">
                docker exec ollama ollama pull llama3.2
              </code>
            </div>
          ) : (
            models.map((model) => (
              <button
                key={model.name}
                onClick={() => {
                  onModelChange(model.name);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 hover:bg-white/10 transition-colors duration-200 border-b border-white/5 last:border-b-0 ${
                  selectedModel === model.name ? "bg-white/10" : ""
                }`}
              >
                <span className="text-white text-sm font-light block">
                  {model.name}
                </span>
                <span className="text-white/40 text-[10px] tracking-wider">
                  {formatSize(model.size)}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
