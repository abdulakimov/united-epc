import { useTranslations } from "next-intl"
import { EmptyState } from "@/components/shared/empty-state"
import { Container, Section } from "@/components/ui/layout"

export default function NotFound() {
  const t = useTranslations("common")
  return (
    <Container>
      <Section>
        <EmptyState
          title="404"
          description={t("not_found")}
        />
      </Section>
    </Container>
  )
}
