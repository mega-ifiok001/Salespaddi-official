'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAiAgentStore } from '@/store/useAiAgentStore';
import { VapiAssistant } from '@/lib/type';
import { Plus, Search } from 'lucide-react';
import React, { useState } from 'react';
import CreateAssistantModel from './CreateAssistantModel';
import { User } from '@prisma/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import {
  HoverCard,
  HoverCardTrigger,
} from '@/components/ui/hover-card';

type Props = {
  aiAgents: VapiAssistant[] | [];
  user: User | null;
};

const AiAgentsSidebar = ({ aiAgents, user }: Props) => {
  const [isModelOpen, setIsModelOpen] = useState(false);
  const { assistant, setAssistant } = useAiAgentStore();
  const router = useRouter();

  const handleCreateAssistantClick = () => {
    if (user?.stripeConnectId) {
      setIsModelOpen(true);
    } else {
      toast.warning(
        'Please connect your Stripe account in settings to create Assistants',
      );
      router.push('/settings');
    }
  };

  return (
    <div className="md:w-[300px] border-b  md:border-r border-border flex flex-col">
      <div className="p-4">
        <HoverCard>
          <HoverCardTrigger>
            <Button
              className={`w-full flex items-center gap-2 mb-4 text-white/40 cursor-pointer ${
                user?.stripeConnectId
                  ? 'bg-primary/0 hover:bg-primary/10 border border-primary/20'
                  : 'bg-card hover:bg-muted border border-border'
              }`}
              onClick={handleCreateAssistantClick}
            >
              <Plus /> Create Assistant
            </Button>
            
          </HoverCardTrigger>
        </HoverCard>
        <div className="relative">
          <Input
            placeholder="Search Ai Agent"
            className="bg-neutral-900 border-neutral-700 pl-10"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
        </div>
      </div>
      <ScrollArea className="mt-4 overflow-auto">
        {aiAgents.length === 0 && (
          <p className="px-4 py-6 text-sm text-muted-foreground text-center">
            No AI agents yet. Click &quot;Create Assistant&quot; to add your
            first one.
          </p>
        )}
        {aiAgents.map((aiAgent) => (
          <div
            className={`p-4 ${
              aiAgent.id === assistant?.id ? 'themeBg' : ''
            } hoverthemeBg cursor-pointer`}
            key={aiAgent.id}
            onClick={() => {
              setAssistant(aiAgent);
            }}
          >
            <div className="font-medium">{aiAgent.name}</div>
          </div>
        ))}
      </ScrollArea>

      <CreateAssistantModel
        isOpen={isModelOpen}
        onClose={() => setIsModelOpen(false)}
      />
    </div>
  );
};

export default AiAgentsSidebar;