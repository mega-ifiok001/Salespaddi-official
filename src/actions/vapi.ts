'use server';

import { aiAgentPrompt } from '@/lib/data';
import { getVapiClient } from '@/lib/vapi/vapiServer';
import { VapiAssistant } from '@/lib/type';
import { onAuthenticateUser } from '@/actions/auth';
import { createNotification } from '@/actions/notifications';

/**
 * The Vapi server SDK types assistants partially (only `assistantId`, `name`...),
 * but the REST API returns the full object (`id`, `firstMessage`, `model`, ...).
 * We normalize into the app-level VapiAssistant shape here.
 */
const normalizeAssistant = (raw: unknown): VapiAssistant => {
  const a = raw as Record<string, unknown> & { assistantId?: string };
  return {
    id: (a.id as string) ?? a.assistantId ?? '',
    name: (a.name as string) ?? 'Untitled Agent',
    firstMessage: a.firstMessage as string | undefined,
    model: a.model as VapiAssistant['model'],
    metadata: a.metadata as Record<string, unknown> | undefined,
  };
};

const normalizeAssistants = (raw: unknown): VapiAssistant[] => {
  if (Array.isArray(raw)) return raw.map(normalizeAssistant);
  const results = (raw as { results?: unknown[] })?.results;
  if (Array.isArray(results)) return results.map(normalizeAssistant);
  return [];
};

export const getAllAssistants = async (): Promise<{
  success: boolean;
  status: number;
  data?: VapiAssistant[];
  message?: string;
  jwtExpired?: boolean;
}> => {
  try {
    const vapiClient = getVapiClient();
    const getAllAgents = await vapiClient.assistants.list();

    return {
      success: true,
      status: 200,
      data: normalizeAssistants(getAllAgents),
    };
  } catch (error: unknown) {
    console.error('Error fetching agents:', error); 

    if (typeof error === 'object' && error !== null) {
      const status =
        'status' in error ? (error as { status: unknown }).status : undefined;
      const body =
        'body' in error ? (error as { body: unknown }).body : undefined;
      const message =
        'message' in error
          ? (error as { message: unknown }).message
          : undefined;

      const isExpiredByStatus = status === 401;

      const isExpiredByBody =
        typeof body === 'object' &&
        body !== null &&
        'message' in body &&
        ((body as { message: unknown }).message === 'JWT has expired.' ||
          typeof (body as { message: unknown }).message === 'string' &&
          (body as { message: string }).message.includes("can't have expiration more than an hour"));

      const isExpiredByMessage =
        typeof message === 'string' && message.includes('JWT has expired');

      if (isExpiredByStatus || isExpiredByBody || isExpiredByMessage) {
        return {
          success: false,
          status: 401,
          message: 'Your session has expired',
          jwtExpired: true,
        };
      }
    }

    return {
      success: false,
      status: 500,
      message: 'Failed to fetch agents',
    };
  }
};

export const createAssistant = async (name: string) => {
  try {
    const vapiClient = getVapiClient();
    const createAssistant = await vapiClient.assistants.create({
      name,
      firstMessage: `Hi there, this is the ${name} for customer support. How can I help you today?`,
      model: {
        model: 'gpt-4o',
        provider: 'openai',
        messages: [
          {
            role: 'system',
            content: aiAgentPrompt,
          },
        ],
        temperature: 0.5,
      },
      serverMessages: [],
    });

    const auth = await onAuthenticateUser();
    if (auth?.user) {
      await createNotification({
        userId: auth.user.id,
        type: 'AGENT_CREATED',
        title: 'AI agent created',
        message: `"${name}" is ready to configure and test-drive.`,
        link: '/ai-agents',
      });
    }

    return {
      success: true,
      status: 200,
      data: normalizeAssistant(createAssistant),
    };
  } catch (error: unknown) {
    console.error('Error creating assistant:', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to create assistant',
    };
  }
};
export const updateAssistant = async (
  assistantId: string,
  firstMessage: string,
  systemPrompt: string,
) => {
  try {
    const vapiClient = getVapiClient();
    const updateAssistant = await vapiClient.assistants.update(assistantId, {
      firstMessage: firstMessage,
      model: {
        model: 'gpt-4o',
        provider: 'openai',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
        ],
      },
      serverMessages: [],
    });
    console.log('Assistant updated', updateAssistant);

    return {
      success: true,
      status: 200,
      data: normalizeAssistant(updateAssistant),
    };
  } catch (error: unknown) {
    console.error('Error updating assistant: ', error);
    return {
      success: false,
      status: 500,
      message: 'Failed to update assistant',
    };
  }
};
