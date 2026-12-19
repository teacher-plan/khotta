-- تقديم موعد المباراة إلى ٨:٠٠ صباحاً (من الأستاذ عيسى).
update public.final_match set kickoff = '2026-12-16 08:00:00+04', updated_at = now() where id = 1;
