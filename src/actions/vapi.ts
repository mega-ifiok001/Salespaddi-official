'use server';

import { aiAgentPrompt } from '@/lib/data';
import { getVapiClient } from '@/lib/vapi/vapiServer';
import { VapiAssistant } from '@/lib/type';
import { onAuthenticateUser } from '@/actions/auth';
import { createNotification } from '@/lib/notifications';
import { prismaClient } from '@/lib/prismaClient';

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
    const auth = await onAuthenticateUser();
    if (!auth?.user) {
      return { success: false, status: 401, message: 'Unauthorized' };
    }
    const vapiClient = getVapiClient();
    const getAllAgents = await vapiClient.assistants.list();
    const ownedByWebinar = await prismaClient.webinar.findMany({
      where: { presenterId: auth.user.id, aiAgentId: { not: null } },
      select: { aiAgentId: true },
    });
    const linkedIds = new Set(ownedByWebinar.map((webinar) => webinar.aiAgentId));
    const assistants = normalizeAssistants(getAllAgents).filter(
      (assistant) =>
        assistant.metadata?.salespaddiOwnerId === auth.user!.id ||
        linkedIds.has(assistant.id),
    );

    return {
      success: true,
      status: 200,
      data: assistants,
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
    const auth = await onAuthenticateUser();
    if (!auth?.user) {
      return { success: false, status: 401, message: 'Unauthorized' };
    }
    const assistantName = name.trim();
    if (!assistantName || assistantName.length > 100) {
      return { success: false, status: 400, message: 'Assistant name must be 1–100 characters.' };
    }
    const vapiClient = getVapiClient();
    const createAssistant = await vapiClient.assistants.create({
      name: assistantName,
      metadata: { salespaddiOwnerId: auth.user.id },
      firstMessage: `Hi there, this is the ${assistantName} for customer support. How can I help you today?`,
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

    await createNotification({
      userId: auth.user.id,
      type: 'AGENT_CREATED',
      title: 'AI agent created',
      message: `"${assistantName}" is ready to configure and test-drive.`,
      link: '/ai-agents',
    });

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
    const auth = await onAuthenticateUser();
    if (!auth?.user) {
      return { success: false, status: 401, message: 'Unauthorized' };
    }
    const vapiClient = getVapiClient();
    const allAssistants = normalizeAssistants(await vapiClient.assistants.list());
    const assistant = allAssistants.find((item) => item.id === assistantId);
    const linkedWebinar = await prismaClient.webinar.findFirst({
      where: { presenterId: auth.user.id, aiAgentId: assistantId },
      select: { id: true },
    });
    if (
      !assistant ||
      (assistant.metadata?.salespaddiOwnerId !== auth.user.id && !linkedWebinar)
    ) {
      return { success: false, status: 403, message: 'You cannot update this assistant.' };
    }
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
