
'use server';

import { getSubscribedUsers } from '@/lib/actions/emailPreferences.actions';

export const getAllUsersForNewsEmail = async () => {
  try {
    const users = await getSubscribedUsers();

    return users
      .filter((user) => user.email && user.name)
      .map((user) => ({
        id: user.id,
        email: user.email,
        name: user.name,
        unsubscribeToken: user.unsubscribeToken,
      }));

  } catch (error) {
    console.error('Error fetching subscribed users for news email:', error);
    return [];
  }
};
