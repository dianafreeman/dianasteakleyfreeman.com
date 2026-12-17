import { S } from '$lib/city/core/copy.js';

// What the two forms share: the checks on their fields (the copy is `form.errors` in
// src/content/strings.json) and sending the data as JSON to the form's action.

const EMAIL = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
export const checkEmail = (v) => {
	if (!v) return S.form.errors.emailMissing;
	if (!EMAIL.test(v)) return S.form.errors.emailInvalid;
	return null;
};
export const checkMessage = (v) => (v ? null : S.form.errors.messageMissing);

/** Runs each rule on its field; returns { field: message } for the ones that fail. */
export const validate = (data, rules) =>
	Object.fromEntries(
		Object.entries(rules)
			.map(([k, rule]) => [k, rule(data[k])])
			.filter(([, msg]) => msg)
	);

/** Posts the data to the action as JSON; resolves true when the service accepted it. */
export const send = async (action, data) => {
	try {
		const r = await fetch(action, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify(data)
		});
		return r.ok;
	} catch {
		return false;
	}
};
