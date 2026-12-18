# geo-grid-app

1. `npm install`
2. انسخ `.env.example` إلى `.env.local` واملأ المفاتيح.
3. في Supabase (SQL Editor) شغّل بالترتيب: `supabase/schema.sql` ثم `supabase/credits.sql` ثم `supabase/trigger.sql`.
4. `npm run dev` ثم افتح http://localhost:3000
5. للنشر: `npx vercel` وأضف نفس المتغيرات في إعدادات المشروع على Vercel.
