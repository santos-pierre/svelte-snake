<script lang="ts">
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Log in - Svelte Snake</title>
</svelte:head>

<main>
	<h1>Svelte Snake</h1>
	{#if form?.unavailable}
		<p role="alert">Login is not available right now. Try again in a minute.</p>
	{:else if data.failed}
		<p role="alert">The login did not finish. Try again.</p>
	{/if}
	<form method="POST" action="/login">
		<button>Log in with Discord</button>
	</form>
</main>
