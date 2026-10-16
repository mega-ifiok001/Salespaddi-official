import type { User, Webinar } from '@prisma/client';
import { AttendedTypeEnum, CallStatusEnum } from '@prisma/client';

export type validationError = Record<string, string>;

export type ValidationResult = {
  valid: boolean;
  errors: validationError;
};

export const validateBasicInfo = (data: {
  webinarName?: string;
  description?: string;
  date?: Date;
  time?: string;
  timeFormat?: 'AM' | 'PM';
}): ValidationResult => {
  const errors: validationError = {};

  if (!data.webinarName?.trim()) {
    errors.webinarName = 'Webinar Name is required';
  }

  if (!data.description?.trim()) {
    errors.description = 'Description is required';
  }

  if (!data.date) {
    errors.date = 'Date is required';
  } else {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (data.date < today) {
      errors.date = 'Webinar date cannot be in the past';
    }
  }

  if (!data.time?.trim()) {
    errors.time = 'Time is required';
  } else {
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(data.time)) {
      errors.time = 'Invalid time format. Use HH:MM';
    } else if (data.date) {
      const [hours, minutes] = data.time.split(':').map(Number);
      const selectedDateTime = new Date(data.date);
      selectedDateTime.setHours(
        data.timeFormat === 'PM' && hours !== 12 ? hours + 12 : hours,
        minutes,
      );

      const currentDate = new Date();
      if (
        data.date.toDateString() === currentDate.toDateString() &&
        selectedDateTime < currentDate
      ) {
        errors.time = 'Webinar time cannot be in the past';
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateCTA = (data: {
  ctaLabel?: string;
  tags?: string[];
  ctaType?: string;
  aiAgent?: string;
}): ValidationResult => {
  const errors: validationError = {};

  if (!data.ctaLabel?.trim()) {
    errors.ctaLabel = 'CTA Label is required';
  }

  if (!data.ctaType) {
    errors.aiAgent = 'AI Agent is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateAdditionalInfo = (data: {
  lockChat?: boolean;
  couponCode?: string;
  couponEnabled?: boolean;
}): ValidationResult => {
  const errors: validationError = {};

  if (data.couponEnabled && !data.couponCode?.trim()) {
    errors.couponCode = 'Coupon Code is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export type AttendanceUser = {
  id: string;
  name: string;
  email: string;
  attendedAt: Date;
  updatedAt: Date;
  stripeConnectId: string | null;
  callStatus: CallStatusEnum;
};

export type AttendanceData = {
  count: number;
  users: AttendanceUser[];
};

export type WebinarAttendanceResponse = {
  success: boolean;
  data?: Record<AttendedTypeEnum, AttendanceData>;
  ctaType?: string;
  tags?: string[];
  status?: number;
  message?: string;
};

export type WebinarWithPresenter = Webinar & {
  presenter: User;
};

export type StreamCallRecording = {
  fileName: string;
  url: string;
  start_time: Date;
  end_time: Date;
  session_id: string;
};

export type ClientProduct = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  status: string;
  image: string | null;
  ownerId: string;
  totalSales: number;
  createdAt: string;
  updatedAt: string;
};

/**
 * App-level shape for a Vapi assistant.
 * The Vapi server SDK's `Assistant` type does not expose `id`, `firstMessage`
 * or `model` directly, but the REST API returns them — so we normalize here.
 */
export type VapiModelMessages = {
  role: string;
  content: string | string[];
};

export type VapiModelConfig = {
  provider?: string;
  model?: string;
  messages?: VapiModelMessages[];
  temperature?: number;
};

export type VapiAssistant = {
  id: string;
  name: string;
  firstMessage?: string;
  model?: VapiModelConfig;
  metadata?: Record<string, unknown>;
};

export type LiveWebinarStats = {
  registered: number;
  attended: number;
  converted: number;
  breakoutRoom: number;
  conversionRate: number;
  revenue: number;
  currency: string;
};

export type DashboardStats = {
  totalWebinars: number;
  upcomingWebinars: number;
  liveWebinars: number;
  endedWebinars: number;
  totalProducts: number;
  totalRegistrations: number;
  totalAttendees: number;
  totalConversions: number;
  conversionRate: number;
  totalRevenue: number;
  formattedRevenue: string;
  agentsCount: number;
  onboarding: {
    hasWebinar: boolean;
    hasProduct: boolean;
    hasAgent: boolean;
    stripeConnected: boolean;
    completedSteps: number;
    totalSteps: number;
  };
  revenueSeries: { name: string; revenue: number }[];
  funnel: { stage: string; count: number }[];
};

export type PlatformStats = {
  totalWebinars: number;
  totalAttendees: number;
  totalConversions: number;
  totalRevenue: number;
};

export type NotificationType =
  | 'WEBINAR_CREATED'
  | 'WEBINAR_STARTING'
  | 'WEBINAR_ENDED'
  | 'RECORDING_READY'
  | 'LEAD_CONVERTED'
  | 'PRODUCT_SALE'
  | 'AGENT_CREATED'
  | 'GENERAL';

export type AppNotification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  link: string | null;
  read: boolean;
  createdAt: string;
};
