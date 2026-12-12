CREATE OR REPLACE FUNCTION public.search_workspace_chats(p_workspace uuid, p_query text, p_offset integer DEFAULT 0)
RETURNS TABLE(thread_id uuid, title text, snippet text, match_type text)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public
AS $$
WITH needle AS (SELECT lower(btrim(p_query)) AS q), matches AS (
 SELECT t.thread_id, t.title, t.created_at,
 strpos(lower(t.title), n.q) > 0 AS title_match,
 m.content, n.q
 FROM public.workspace_threads t CROSS JOIN needle n
 LEFT JOIN LATERAL (
   SELECT e.message->>'content' AS content
   FROM jsonb_array_elements(t.messages) WITH ORDINALITY AS e(message, position)
   WHERE (e.message->>'role' = 'user' OR (e.message->>'role' = 'assistant' AND NOT (e.message ? 'tool_calls')))
     AND strpos(lower(coalesce(e.message->>'content','')), n.q) > 0
   ORDER BY e.position LIMIT 1
 ) m ON true
 WHERE t.workspace_id = p_workspace AND length(n.q) BETWEEN 1 AND 200
 AND (strpos(lower(t.title), n.q) > 0 OR m.content IS NOT NULL)
)
SELECT thread_id, title,
 CASE WHEN content IS NULL THEN left(title, 200)
 ELSE substring(content FROM greatest(1, strpos(lower(content), q) - 60) FOR 220) END,
 CASE WHEN title_match AND content IS NOT NULL THEN 'title and message' WHEN title_match THEN 'title' ELSE 'message' END
FROM matches ORDER BY created_at DESC, thread_id LIMIT 51 OFFSET greatest(0,p_offset);
$$;
REVOKE ALL ON FUNCTION public.search_workspace_chats(uuid,text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_workspace_chats(uuid,text,integer) TO service_role;