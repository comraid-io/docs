import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import {DocsLayout} from '@/components/DocsLayout';
import {ThemeProvider} from '@/components/theme-provider';
import {ApiReferencePage} from '@/pages/ApiReferencePage';
import {AcknowledgementsPage} from '@/pages/AcknowledgementsPage';
import {AttributesPage} from '@/pages/AttributesPage';
import {AttributionPage} from '@/pages/AttributionPage';
import {AuthenticationPage} from '@/pages/AuthenticationPage';
import {ContactsPage} from '@/pages/ContactsPage';
import {DashboardAudiencePage} from '@/pages/DashboardAudiencePage';
import {DashboardAuthPage} from '@/pages/DashboardAuthPage';
import {DashboardKeysPage} from '@/pages/DashboardKeysPage';
import {DashboardOverviewPage} from '@/pages/DashboardOverviewPage';
import {DashboardPushPage} from '@/pages/DashboardPushPage';
import {EndpointsPage} from '@/pages/EndpointsPage';
import {ErrorsPage} from '@/pages/ErrorsPage';
import {FcmSetupPage} from '@/pages/FcmSetupPage';
import {GettingStartedPage} from '@/pages/GettingStartedPage';
import {MigrationOnesignalPage} from '@/pages/MigrationOnesignalPage';
import {MigrationRnfirebasePage} from '@/pages/MigrationRnfirebasePage';
import {AndroidSdkPage} from '@/pages/AndroidSdkPage';
import {IosSdkPage} from '@/pages/IosSdkPage';
import {NodeSdkPage} from '@/pages/NodeSdkPage';
import {ReactNativePage} from '@/pages/ReactNativePage';
import {NotificationsPage} from '@/pages/NotificationsPage';
import {RateLimitsPage} from '@/pages/RateLimitsPage';
import {SegmentsPage} from '@/pages/SegmentsPage';

export function App() {
	return (
		<ThemeProvider defaultTheme="system" storageKey="comraid-docs-theme">
			<BrowserRouter>
				<Routes>
					<Route element={<DocsLayout />}>
						<Route index element={<GettingStartedPage />} />
						<Route
							path="authentication"
							element={<AuthenticationPage />}
						/>
						<Route path="fcm-setup" element={<FcmSetupPage />} />
						<Route
							path="migration/onesignal"
							element={<MigrationOnesignalPage />}
						/>
						<Route
							path="migration/rnfirebase"
							element={<MigrationRnfirebasePage />}
						/>
						<Route path="sdks/node" element={<NodeSdkPage />} />
						<Route path="sdks/android" element={<AndroidSdkPage />} />
						<Route path="sdks/ios" element={<IosSdkPage />} />
						<Route
							path="sdks/react-native"
							element={<ReactNativePage />}
						/>
						<Route path="contacts" element={<ContactsPage />} />
						<Route path="attributes" element={<AttributesPage />} />
						<Route path="endpoints" element={<EndpointsPage />} />
						<Route
							path="notifications"
							element={<NotificationsPage />}
						/>
						<Route path="segments" element={<SegmentsPage />} />
						<Route
							path="acknowledgements"
							element={<AcknowledgementsPage />}
						/>
						<Route
							path="api-reference"
							element={<ApiReferencePage />}
						/>
						<Route path="dashboard" element={<DashboardOverviewPage />} />
						<Route path="dashboard/auth" element={<DashboardAuthPage />} />
						<Route path="dashboard/push" element={<DashboardPushPage />} />
						<Route
							path="dashboard/audience"
							element={<DashboardAudiencePage />}
						/>
						<Route path="dashboard/keys" element={<DashboardKeysPage />} />
						<Route path="errors" element={<ErrorsPage />} />
						<Route path="rate-limits" element={<RateLimitsPage />} />
						<Route
							path="attribution"
							element={<AttributionPage />}
						/>
						<Route path="*" element={<Navigate to="/" replace />} />
					</Route>
				</Routes>
			</BrowserRouter>
		</ThemeProvider>
	);
}
