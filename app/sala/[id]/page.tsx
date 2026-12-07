import Chamada from "./Chamada";

export default async function SalaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <Chamada id={id} />;
}
