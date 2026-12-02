import { createClient } from "@/lib/supabase/server";

export default async function TestDbPage() {
  const supabase = await createClient();
  const { data: animals, error } = await supabase
    .from("animals")
    .select("id, name, species")
    .order("name");

  if (error) {
    return <p className="p-8 text-red-600">Error: {error.message}</p>;
  }

  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Supabase connection test</h1>
      <p className="mb-4">Found {animals.length} animals</p>
      <ul className="space-y-1">
        {animals.map((animal) => (
          <li key={animal.id}>
            {animal.name} ({animal.species})
          </li>
        ))}
      </ul>
    </main>
  );
}