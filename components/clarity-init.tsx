'use client';

import {useEffect} from 'react';
import {initClarity} from '@/lib/clarity';

/** Client-only Clarity bootstrap (production + project id required). */
export function ClarityInit() {
	useEffect(() => {
		initClarity();
	}, []);
	return null;
}
