import {useEffect} from 'react';

const APP_NAME = 'ComRaid Docs';

/** Sets `document.title` to `{title} · ComRaid Docs`. */
export function useDocumentTitle(title: string) {
	useEffect(() => {
		document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
	}, [title]);
}
