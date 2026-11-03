import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import {DocsLayout} from '@/components/DocsLayout';
import {ThemeProvider} from '@/components/theme-provider';
import {ApiReferencePage} from '@/site-pages/ApiReferencePage';
import {AcknowledgementsPage} from '@/site-pages/AcknowledgementsPage';
import {AttributesPage} from '@/site-pages/AttributesPage';
import {AttributionPage} from '@/site-pages/AttributionPage';
import {AuthenticationPage} from '@/site-pages/AuthenticationPage';
import {ContactsPage} from '@/site-pages/ContactsPage';
import {DashboardAudiencePage} from '@/site-pages/DashboardAudiencePage';
import {DashboardAuthPage} from '@/site-pages/DashboardAuthPage';
import {DashboardKeysPage} from '@/site-pages/DashboardKeysPage';
import {DashboardOverviewPage} from '@/site-pages/DashboardOverviewPage';
import {DashboardPushPage} from '@/site-pages/DashboardPushPage';
import {EndpointsPage} from '@/site-pages/EndpointsPage';
import {ErrorsPage} from '@/site-pages/ErrorsPage';
import {FcmSetupPage} from '@/site-pages/FcmSetupPage';
import {GettingStartedPage} from '@/site-pages/GettingStartedPage';
import {MigrationOnesignalPage} from '@/site-pages/MigrationOnesignalPage';
import {MigrationRnfirebasePage} from '@/site-pages/MigrationRnfirebasePage';
import {AndroidSdkPage} from '@/site-pages/AndroidSdkPage';
import {IosSdkPage} from '@/site-pages/IosSdkPage';
import {NodeSdkPage} from '@/site-pages/NodeSdkPage';
import {ReactNativePage} from '@/site-pages/ReactNativePage';
import {NotificationsPage} from '@/site-pages/NotificationsPage';
import {RateLimitsPage} from '@/site-pages/RateLimitsPage';
import {SegmentsPage} from '@/site-pages/SegmentsPage';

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
