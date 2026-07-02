import { ClientProfile } from "@/components/insurance/client-profile"

interface Props {
  searchParams: Promise<{ name?: string }>
}

export default async function Page({ searchParams }: Props) {
  const { name } = await searchParams
  return <ClientProfile name={name ?? ""} />
}
