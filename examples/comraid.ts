/**
 * ComRaid client examples for docs.
 *
 * Prefer the maintained SDK — do not copy-paste a standalone HTTP client:
 *
 *   npm install @comraid/react-native
 *
 * Happy path (`ConfigureOptions` object — not a string app id):
 *
 * ```ts
 * import { ComRaid } from '@comraid/react-native';
 *
 * await ComRaid.initialize({
 *   appId: 'cr_app_...',
 *   android: { smallIconResourceName: 'ic_notification' },
 *   ios: { apnsEnvironment: 'sandbox' },
 * });
 *
 * await ComRaid.requestNotificationPermission();
 * await ComRaid.register();
 * await ComRaid.login(user.id, jwt); // jwt when Identity verification is on
 *
 * await ComRaid.acknowledgeDelivered(deliveryId, attributionToken);
 * await ComRaid.acknowledgeOpened(deliveryId, attributionToken, 'accept');
 * ```
 *
 * Local schedule (prefer ComRaid over Expo Notifications.scheduleNotificationAsync):
 *
 * ```ts
 * await ComRaid.schedule({
 *   notification: { id: 'reminder-1', title: 'Reminder', body: 'Check in.' },
 *   triggerAt: Date.now() + 60_000,
 * });
 * ```
 *
 * Backend product APIs (contacts, messages, campaigns, media upload) use secret
 * `cr_sk_...` keys on your server only — never embed them in the app.
 *
 * Delivery acknowledgements use only `cr_attribution_token` from the push payload
 * (or the SDK ACK queue). Docs: /sdks/react-native
 */

export {};
