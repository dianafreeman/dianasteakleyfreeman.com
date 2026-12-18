<script>
	import CheckboxField from './types/CheckboxField.svelte';
	import SelectField from './types/SelectField.svelte';
	import TextAreaField from './types/TextAreaField.svelte';
	import TextField from './types/TextField.svelte';

	// One labelled field of a form: its label, the error under it when there is one, and the
	// control (fieldType: text, textArea, select or checkbox). The value binds to the form's data.
	let {
		fieldType,
		id,
		label,
		error = null,
		options = null,
		required = false,
		type = 'text',
		hideLabel = false,
		value = $bindable('')
	} = $props();
	const TYPES = {
		select: SelectField,
		textArea: TextAreaField,
		text: TextField,
		checkbox: CheckboxField
	};
	const Field = $derived(TYPES[fieldType]);
</script>

<div class="field" class:invalid={!!error}>
	{#if !hideLabel && fieldType !== 'checkbox'}
		<label for={id}
			>{label}{#if error}<span class="error"> {error}</span>{/if}</label
		>
	{/if}
	<Field {id} {label} {options} {required} {type} invalid={!!error} bind:value />
</div>

<style>
	.field {
		margin: 0 0 16px;
	}
	label {
		display: block;
		margin: 0 0 6px;
		font: 600 var(--fs) / 1.3 var(--font);
		color: var(--paper-ink);
	}
	.error {
		font-weight: 500;
		color: var(--paper-alert);
	}
</style>
