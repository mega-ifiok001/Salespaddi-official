import { VapiAssistant } from '@/lib/type';
import { create } from 'zustand';

type AiAgentStore = {
  assistant: VapiAssistant | null;
  setAssistant: (assistant: VapiAssistant) => void;
  clearAiAssistant: () => void;
};

export const useAiAgentStore = create<AiAgentStore>((set) => ({
  assistant: null,
  setAssistant: (assistant) => set({ assistant }),
  clearAiAssistant: () => set({ assistant: null }),
}));
 