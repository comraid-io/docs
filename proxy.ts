import {NextResponse} from 'next/server';

/** Placeholder proxy; markdown Accept negotiation can land with richer content later. */
export default function proxy() {
	return NextResponse.next();
}
