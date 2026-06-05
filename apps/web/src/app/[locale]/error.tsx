"use client"

import { useTranslations } from "next-intl"
import { ErrorState } from "@/components/shared/error-state"
import { Container, Section } from "@/components/ui/layout"

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("common")
  return (
    <Container>
      <Section>
        <ErrorState message={t("error")} onRetry={reset} />
      </Section>
    </Container>
  )
}
