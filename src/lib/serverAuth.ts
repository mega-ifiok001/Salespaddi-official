import { onAuthenticateUser } from '@/actions/auth';

/** Resolve the Clerk session to the app's database user for server actions. */
export const getAuthenticatedAppUser = async () => {
  const result = await onAuthenticateUser();
  return result?.user ?? null;
};
