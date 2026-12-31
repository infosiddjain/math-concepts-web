import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHero } from "@/components/ui/PageHero";
import { privacySections, privacySummary, privacyUpdated } from "@/lib/content/privacy";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How the Math Concepts app and website handle your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHero title="Privacy policy" description={privacySummary} />
      <Container className="max-w-3xl space-y-9 py-14">
        <p className="text-sm text-steel-400">Last updated {privacyUpdated}</p>
        {privacySections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-semibold text-cloud-100">{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed text-cloud-100">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <section>
          <h2 className="text-xl font-semibold text-cloud-100">Questions about privacy</h2>
          <p className="mt-3 text-cloud-100">
            Email{" "}
            <a href={`mailto:${site.email}`} className="font-medium text-crimson-400 underline underline-offset-4">
              {site.email}
            </a>
            .
          </p>
        </section>
      </Container>
    </>
  );
}
