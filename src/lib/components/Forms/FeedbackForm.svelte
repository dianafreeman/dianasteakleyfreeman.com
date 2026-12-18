<script>
	import { S } from '$lib/city/core/copy.js';
	import Button from '../Buttons/Button.svelte';
	import FormField from '../FormFields/FormField.svelte';
	import { checkEmail, checkMessage, send, validate } from './send.js';

	// The feedback form for City Hall's Feedback entry. `action` is where a submission is posted
	// as JSON (a form service's endpoint); until one is given the form cannot send.
	let { action = null } = $props();
	let data = $state({
			firstName: '',
			lastName: '',
			emailAddress: '',
			feedbackArea: '',
			message: ''
		}),
		errors = $state({}),
		status = $state(null), // null, 'sending', 'sent' or 'failed'
		form = $state();
	const RULES = { emailAddress: checkEmail, message: checkMessage };
	const submit = async (e) => {
		e.preventDefault();
		errors = validate(data, RULES);
		const first = Object.keys(errors)[0];
		if (first) return form.querySelector(`#${first}`)?.focus();
		if (!action) return (status = 'failed');
		status = 'sending';
		status = (await send(action, { form: 'feedback', ...data })) ? 'sent' : 'failed';
	};
</script>

<form name="feedback" bind:this={form} onsubmit={submit} novalidate>
	<h2>{S.form.feedbackHeading}</h2>
	{#if status === 'sent'}
		<p class="status" role="status">{S.form.sent}</p>
	{:else}
		<div class="pair">
			<FormField
				fieldType="text"
				id="firstName"
				label={S.form.firstName}
				bind:value={data.firstName}
			/>
			<FormField
				fieldType="text"
				id="lastName"
				label={S.form.lastName}
				bind:value={data.lastName}
			/>
		</div>
		<FormField
			fieldType="text"
			type="email"
			id="emailAddress"
			label={S.form.email}
			error={errors.emailAddress}
			bind:value={data.emailAddress}
		/>
		<FormField
			fieldType="select"
			id="feedbackArea"
			label={S.form.feedbackType}
			options={S.form.feedbackTypes}
			bind:value={data.feedbackArea}
		/>
		<FormField
			fieldType="textArea"
			id="message"
			label={S.form.message}
			error={errors.message}
			bind:value={data.message}
		/>
		<div class="foot">
			<p class="status" role="status">{status === 'failed' ? S.form.failed : ''}</p>
			<Button type="submit" disabled={status === 'sending'}
				>{status === 'sending' ? S.form.sending : S.form.send}</Button
			>
		</div>
	{/if}
</form>

<style>
	form {
		margin: 1.4em 0;
		max-width: 34em;
		font: 500 var(--fs) / 1.5 var(--font);
		color: var(--paper-ink);
	}
	h2 {
		margin: 0 0 20px;
		font: 600 26px/1.2 var(--font-title);
		letter-spacing: -0.01em;
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0 12px;
	}
	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.status {
		margin: 0;
		color: var(--paper-soft);
	}
	@media (max-width: 760px) {
		.pair {
			grid-template-columns: 1fr;
		}
	}
</style>
