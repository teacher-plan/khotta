// نقطة الدخول في Supabase Edge Functions. لم تُنشر بعد.
import { createApp } from '../_shared/app.ts';

Deno.serve(createApp((name) => Deno.env.get(name)));
