'use client';

import {useEffect} from 'react';
import {initClarity, setClarityConsent} from '@/lib/clarity';
import {CONSENT_CHANGED_EVENT, readConsent, type ConsentChoice} from '@/lib/consent';
import {initGoogleTag, setGoogleConsent} from '@/lib/google-analytics';

/**
 * Client-only analytics bootstrap (production only). Loads Clarity and Google Analytics in
 * their denied state, then applies the visitor's saved choice and any later choice
 * made in the cookie banner.
 */
export function ClarityInit() {
	useEffect(() => {
		initClarity();
		initGoogleTag();
		if (readConsent() === 'granted') {
			setClarityConsent(true);
			setGoogleConsent(true);
		}
		const onChange = (event: Event) => {
			const granted = (event as CustomEvent<ConsentChoice>).detail === 'granted';
			setClarityConsent(granted);
			setGoogleConsent(granted);
		};
		window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
		return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
	}, []);
	return null;
}
