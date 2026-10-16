'use client';

import React, { useEffect, useRef, useState } from 'react';
import Vapi from '@vapi-ai/web';
import { useAiAgentStore } from '@/store/useAiAgentStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, StopCircle, PlayCircle, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

type Props = {
  assistant: { id: string; name: string } | null;
};

const VapiTestDriveSandbox = ({ assistant: fallbackAssistant }: Props) => {
  const { assistant: selected } = useAiAgentStore();
  // Prefer the agent the user picked in the sidebar; fall back to the first one.
  const assistant: { id: string; name: string } | null = selected?.id
    ? { id: selected.id, name: selected.name ?? 'Agent' }
    : fallbackAssistant;
  const assistantId = assistant?.id ?? null;
  const vapiRef = useRef<Vapi | null>(null);
  const [status, setStatus] = useState<
    'idle' | 'starting' | 'running' | 'stopped' | 'error'
  >('idle');
  const [transcript, setTranscript] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (!assistantId) return;

    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_API_KEY || '');
    setStatus('idle');
    setTranscript([]);
    setError(null);
    setIsMuted(false);

    vapi.on('message', (message: unknown) => {
      const text =
        typeof message === 'string'
          ? message
          : (message as { message?: unknown })?.message;
      setTranscript((prev) => [...prev, `AI: ${String(text)}`]);
    });

    vapi.on('speech-start', () => {
      setTranscript((prev) => [...prev, 'AI: (speaking)']);
    });

    vapi.on('speech-end', () => {
      setTranscript((prev) => prev.filter((l) => l !== 'AI: (speaking)'));
    });

    vapi.on('call-start', () => {
      setStatus('running');
      setError(null);
    });

    vapi.on('call-end', () => {
      setStatus('stopped');
      setTranscript((prev) => [...prev, 'AI: (call ended)']);
    });

    vapi.on('error', (err: unknown) => {
      const message =
        typeof err === 'string'
          ? err
          : (err as { message?: unknown })?.message;
      setError(String(message));
      setStatus('error');
      toast.error(`Vapi error: ${String(message)}`);
    });

    vapiRef.current = vapi;

    return () => {
      vapi.removeAllListeners();
      try {
        vapi.stop();
      } catch {
        // call may not have started; nothing to stop
      }
      vapiRef.current = null;
    };
  }, [assistantId]);

  const start = async () => {
    if (!assistant?.id) return;
    try {
      setStatus('starting');
      setError(null);
      await vapiRef.current?.start(assistant.id);
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : String(e);
      setError(message);
      setStatus('error');
      toast.error(`Failed to start: ${message}`);
    }
  };

  const stop = () => {
    vapiRef.current?.stop();
    setStatus('stopped');
    setTranscript((prev) => [...prev, 'AI: (call stopped)']);
  };

  const toggleMute = () => {
    vapiRef.current?.setMuted(!isMuted);
    setIsMuted((m) => !m);
  };

  return (
    <div className="themeBgLight rounded-xl p-4 sm:p-6 mb-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="h-5 w-5 rounded-full flex items-center justify-center text-xs">
          <MessageSquare className="h-3 w-3" />
        </div>
        <span className="uppercase text-sm font-semibold">TEST DRIVE</span>
        {selected && (
          <Badge variant="secondary" className="ml-2">
            {selected.name}
          </Badge>
        )}
      </div>

      {/* Live transcript */}
      <div className="mb-4">
        <ScrollArea className="max-h-32">
          <div className="space-y-1 text-xs text-primary/80">
            {transcript.slice(-30).map((line, i) => (
              <div key={i} className="text-xs">
                {line}
              </div>
            ))}
            {transcript.length === 0 && (
              <p className="text-primary/40">
                No messages yet. Start a call to see the transcript.
              </p>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {status === 'idle' && (
          <Button
            onClick={start}
            disabled={!assistant}
            className="bg-sage hover:bg-sage/90 text-white"
          >
            <PlayCircle className="mr-2 h-4 w-4" />
            Talk to Agent
          </Button>
        )}

        {status === 'starting' && (
          <Button variant="outline" disabled>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Starting...
          </Button>
        )}

        {status === 'running' && (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={stop}
              variant="destructive"
              className="gap-2"
            >
              <StopCircle className="h-4 w-4" />
              Stop
            </Button>
            <Button
              onClick={toggleMute}
              variant="outline"
              className="gap-2"
            >
              {isMuted ? 'Unmute' : 'Mute'}
            </Button>
          </div>
        )}

        {status === 'stopped' && (
          <Button
            onClick={start}
            disabled={!assistant}
            className="bg-sage hover:bg-sage/90 text-white"
          >
            <PlayCircle className="mr-2 h-4 w-4" />
            Resume
          </Button>
        )}

        {status === 'error' && (
          <Button variant="outline" onClick={start} className="text-red-500">
            <StopCircle className="mr-2 h-4 w-4" />
            Retry
          </Button>
        )}

        <span className="text-xs text-muted-foreground self-center">
          {status === 'running' ? 'Live' : status === 'starting' ? 'Starting' : 'Idle'}
        </span>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-500">{error}</p>
      )}
    </div>
  );
};

export default VapiTestDriveSandbox;
