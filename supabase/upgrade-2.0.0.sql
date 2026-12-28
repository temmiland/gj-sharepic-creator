-- Einmalig ausführen, sobald Version 2.0.0 live ist. Ältere Versionen brauchen beides noch.

-- Erlaubte bisher, alle geteilten Vorlagen abzurufen
drop policy if exists "anon select" on public.shared_templates;

-- Die Vorlagen von früher, in der App durch die neuen ersetzt
update public.default_templates set enabled = false
where template->>'id' in ('titleOnly', 'titleAndText', 'event', 'pictogramOnly', 'textOnly', 'story-top', 'story-bottom');
