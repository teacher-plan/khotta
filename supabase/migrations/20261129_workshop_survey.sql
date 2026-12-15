-- استبيان ورشة «توظيف كلود للمعلّمين» (٢٩ نوفمبر — طلب الأستاذ عيسى):
-- صفحة استبيان عامة (workshop/survey.html) يمسح المعلّمون رمزها فيجيبون بلا حساب،
-- وصفحة نتائج (workshop/survey-results.html) لا يراها إلا مشرف المنصّة.
--
-- الجدول مغلق تماماً بـRLS بلا أي سياسة: لا قراءة ولا كتابة مباشرة لأحد.
-- الإرسال عبر دالّة واحدة تتحقّق من الحجم والبنية، والقراءة عبر دالّة مشرفٍ فقط.
-- متعادلة (idempotent): إعادة تشغيلها لا تضرّ.

CREATE TABLE IF NOT EXISTS public.workshop_survey (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  workshop    text NOT NULL DEFAULT 'claude-teachers',
  answers     jsonb NOT NULL,
  CONSTRAINT workshop_survey_answers_object CHECK (jsonb_typeof(answers) = 'object'),
  CONSTRAINT workshop_survey_answers_size   CHECK (pg_column_size(answers) < 8000),
  CONSTRAINT workshop_survey_workshop_len   CHECK (char_length(workshop) <= 60)
);

CREATE INDEX IF NOT EXISTS workshop_survey_workshop_created_idx
  ON public.workshop_survey (workshop, created_at DESC);

ALTER TABLE public.workshop_survey ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.workshop_survey FROM PUBLIC, anon, authenticated;

-- الإرسال: للجميع (بلا حساب)، إجابة واحدة في كل استدعاء.
CREATE OR REPLACE FUNCTION public.submit_workshop_survey(p_workshop text, p_answers jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_answers IS NULL OR jsonb_typeof(p_answers) <> 'object' THEN
    RAISE EXCEPTION 'invalid_answers';
  END IF;
  IF pg_column_size(p_answers) >= 8000 THEN
    RAISE EXCEPTION 'answers_too_large';
  END IF;
  -- حدٌّ بسيط للإغراق: ٣٠٠ إجابة في الساعة للورشة الواحدة
  IF (SELECT count(*) FROM public.workshop_survey
       WHERE workshop = coalesce(nullif(left(p_workshop, 60), ''), 'claude-teachers')
         AND created_at > now() - interval '1 hour') >= 300 THEN
    RAISE EXCEPTION 'rate_limited';
  END IF;
  INSERT INTO public.workshop_survey (workshop, answers)
  VALUES (coalesce(nullif(left(p_workshop, 60), ''), 'claude-teachers'), p_answers);
END;
$$;

REVOKE ALL ON FUNCTION public.submit_workshop_survey(text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_workshop_survey(text, jsonb) TO anon, authenticated;

-- النتائج: لمشرف المنصّة فقط.
CREATE OR REPLACE FUNCTION public.admin_workshop_survey(p_workshop text DEFAULT 'claude-teachers')
RETURNS TABLE (id uuid, created_at timestamptz, answers jsonb)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_app_admin() THEN
    RAISE EXCEPTION 'not_authorized';
  END IF;
  RETURN QUERY
    SELECT s.id, s.created_at, s.answers
      FROM public.workshop_survey s
     WHERE s.workshop = coalesce(nullif(p_workshop, ''), 'claude-teachers')
     ORDER BY s.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_workshop_survey(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_workshop_survey(text) TO authenticated;
