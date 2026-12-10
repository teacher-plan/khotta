# Daily manual extracts (S2 queue)

Follow CLAUDE.md «بناء الدروس يدوياً». Per lesson:

1. Pick the next queue items without `src/{id}.json`:
   `python3 -c "import json,os;q=json.load(open('tools/extracts/s2_queue.json'));print([i['id'] for i in q if not os.path.exists(f'tools/extracts/src/{i[\"id\"]}.json')][:12])"`
   Skip ids handled elsewhere (e.g. 9084–9086).
2. Lookup pages, book offsets and guide page:
   `python3 tools/extracts/q.py "select c.id,c.grade,c.subject,c.lesson,c.page,(select page from curriculum c2 where c2.semester=c.semester and c2.subject=c.subject and c2.grade=c.grade and c2.sort>c.sort and c2.page is not null order by sort limit 1) nxt,(select string_agg(b.base_path||':'||b.offset_pages,' ') from book_sources b where b.grade=c.grade::text and b.subject=c.subject and b.semester=c.semester) bs,(select string_agg(t.id||':'||t.base_path||':'||t.offset_pages||':'||(e->>'guide_page'),' ') from teacher_guides t, jsonb_array_elements(t.toc) e where (e->>'matched_curriculum_id')::int=c.id) g from curriculum c where id in (ID)"`
3. Render pages into a scratch dir (NOT the repo): `cd $SCRATCH && python3 /home/user/khotta/tools/extracts/pg.py <base_path> <offset> <first> <last> <prefix>`; read every image. If printed page numbers don't match, fix `book_sources.offset_pages` / guide TOC in the DB and note it.
4. Write `$SCRATCH/w{id}.py` building dict `d` (schema: see `example_w9726.py` with guide, `example_w9271.py`), dumping to `tools/extracts/src/{id}.json`. Content verbatim from books; answers from the guide key when present, else derived and checked; ≥8 exam seeds; single exam form.
5. From repo root: `python3 $SCRATCH/w{id}.py && python3 tools/extracts/write_lesson.py {id}`
6. `git add -A tools/extracts supabase/_uploads/manual-extracts`, commit (with the session footer), push to `claude/vibrant-gates-3a8c6q`.
7. After the batch, dispatch upload once:
   `gh api -X POST repos/teacher-plan/khotta/actions/workflows/exam-khotta-test.yml/dispatches -f ref=claude/vibrant-gates-3a8c6q -f "inputs[body]={}" -f "inputs[uploads]=supabase/_uploads/manual-extracts"`
8. Report in Arabic (masculine) to أ. عيسى: lessons done, DB page/TOC fixes, book/guide errors found.
