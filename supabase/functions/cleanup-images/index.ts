import { createClient } from 'jsr:@supabase/supabase-js@2';

// Same period as in supabase/schema.sql and src/constants/retention.ts
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

Deno.serve(async () => {
	const supabase = createClient(
		Deno.env.get('SUPABASE_URL')!,
		Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
	);

	const cutoff = Date.now() - MAX_AGE_MS;
	const toDelete: string[] = [];
	let offset = 0;

	// Page through all files (Storage list() returns max 100 per call)
	while (true) {
		const { data: files, error } = await supabase.storage
			.from('images')
			.list('', { limit: 100, offset });

		if (error) return new Response(error.message, { status: 500 });
		if (!files || files.length === 0) break;

		for (const file of files) {
			const ts = parseInt(file.name.split('-')[0], 10);
			if (!isNaN(ts) && ts < cutoff) {
				toDelete.push(file.name);
			}
		}

		if (files.length < 100) break;
		offset += 100;
	}

	if (toDelete.length > 0) {
		const { error } = await supabase.storage.from('images').remove(toDelete);
		if (error) return new Response(error.message, { status: 500 });
	}

	return new Response(`Deleted ${toDelete.length} files`, { status: 200 });
});
