import { ProposalBuilder } from "@/components/insurance/proposal-builder"
import { EditPolicy } from "@/components/insurance/edit-policy"

interface Props {
  searchParams: Promise<{ id?: string }>
}

export default async function Page({ searchParams }: Props) {
  const { id } = await searchParams
  if (id) return <EditPolicy id={Number(id)} />
  return <ProposalBuilder />
}