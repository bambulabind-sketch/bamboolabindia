import { Notification } from './notifications.model.js';
export async function notify(ownerId: string, title: string, message: string, href = '/account/settings') {
  await Notification.create({ ownerId, title, message, href });
}
