/**
 * ComRaid client examples for docs.
 *
 * Prefer the maintained SDK — do not copy-paste a standalone HTTP client:
 *
 *   npm install @comraid/react-native
 *   npx expo install expo-notifications expo-task-manager
 *   npm install @react-native-async-storage/async-storage
 *
 * Expo happy path (token register, category/channel sync, silent ACKs):
 *
 * ```ts
 * import AsyncStorage from '@react-native-async-storage/async-storage';
 * import {
 *   ComRaid,
 *   configureComRaidBackgroundAcks,
 *   registerComRaidBackgroundTask,
 * } from '@comraid/react-native/expo';
 *
 * configureComRaidBackgroundAcks({ storage: AsyncStorage });
 * await registerComRaidBackgroundTask();
 * await ComRaid.initialize('cr_app_...', {
 *   storage: AsyncStorage,
 *   // Optional iOS: apnsEnvironment: 'sandbox' | 'production'
 * });
 * await ComRaid.login(user.id); // optional jwt when Identity verification is required
 * ```
 *
 * Payload helpers (also re-exported from `@comraid/react-native`):
 *
 * ```ts
 * import {
 *   extractDeliveryAttribution,
 *   extractPushActions,
 *   extractPushDisplay,
 *   COMRAID_IOS_ACTIONS_CATEGORY,
 * } from '@comraid/react-native';
 * ```
 *
 * Backend product APIs (contacts, notifications, media upload) use secret
 * `cr_live_...` / `cr_test_...` keys on your server only — never embed them in the app.
 *
 * Delivery acknowledgements use only `cr_attribution_token` from the push payload
 * (or the SDK ACK queue). Docs: /sdks/react-native
 *
 * Token ownership: store `subscription_credential` from the first register response.
 * Rotate the push token with POST /mobile/subscriptions/{id}/token (SDK handles this
 * when the device token changes). Presenting the same FCM/APNs token without ownership
 * deactivates the previous endpoint (last-writer-wins).
 */

export {
	ComRaidClient,
	extractDeliveryAttribution,
	extractPushActions,
	extractPushDisplay,
	normalizeNotificationData,
	ATTRIBUTION_STORAGE_PREFIX,
	COMRAID_IOS_ACTIONS_CATEGORY,
	DEFAULT_API_BASE_URL,
	SUBSCRIPTION_STORAGE_KEY,
	type AndroidCategory,
	type AsyncStorageLike,
	type ComRaidClientOptions,
	type DeliveryAttribution,
	type LoginOptions,
	type PushAction,
	type RegisterPushTokenInput,
} from '@comraid/react-native';

export {
	ComRaid,
	configureComRaidBackgroundAcks,
	registerComRaidBackgroundTask,
	ensureAndroidChannels,
	attachSilentAckInterceptors,
} from '@comraid/react-native/expo';
