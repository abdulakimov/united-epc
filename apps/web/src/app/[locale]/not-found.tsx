import { useTranslations, useLocale } from "next-intl"
import { Compass } from "lucide-react"
import { EmptyState } from "@/components/shared/empty-state"
import { Container, Section } from "@/components/ui/layout"
import { Link } from "@/i18n/navigation"

export default function NotFound() {
  const t = useTranslations("common")
  const locale = useLocale()
  return (
    <Container>
      <Section>
        <EmptyState
          className="min-h-[60vh] justify-center"
          icon={<Compass className="size-7" />}
          title="404"
          description={t("not_found")}
          action={
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              {locale === "ru" ? "На главную" : "Bosh sahifaga"}
            </Link>
          }
        />
      </Section>
    </Container>
  )
}
