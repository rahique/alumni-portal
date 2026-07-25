
import { createClient } from "@/lib/supabase/server";

export default async function TestPage() {
  const supabase = await createClient();
  const response  = await supabase.from("profiles").select("*").eq("role", "student");
  const data = response.data.length;

  return (
    <section className="min-h-[90dvh] bg-background px-4 py-10 sm:px-6 lg:px-8">
      <pre>{JSON.stringify(data, null, 3)}</pre>
    </section>
  );
}
