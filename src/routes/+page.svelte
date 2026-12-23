<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Svelte Snake</title>
</svelte:head>

<main>
	<h1>Svelte Snake</h1>
	<p>Hello <span data-testid="player">{data.player.name}</span></p>
	<form method="POST" action="/?/createRoom">
		<button>Create a room</button>
	</form>
	<p><a href="/play">Practice alone</a></p>
	<form method="POST" action="/logout">
		<button>Log out</button>
	</form>
</main>
