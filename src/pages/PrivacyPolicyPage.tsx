import { SeoHead } from '../components/SeoHead';
import { useSiteSettings } from '../hooks/use-data';

export default function PrivacyPolicyPage() {
  const { data: settings } = useSiteSettings();
  const email = settings?.email || 'advisory@olatrealtors.com';
  const address =
    settings?.address ||
    'Suite 204, Admiralty Plaza, Admiralty Way, Lekki Phase 1, Lagos, Nigeria';

  return (
    <>
      <SeoHead
        title="Privacy Policy (NDPA 2023) | Olat Realtors and Construction"
        description="How Olat Realtors and Construction collects, uses, and protects your personal data under the Nigeria Data Protection Act 2023."
      />

      <section className="bg-[#FAF7F2] py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Nigeria Data Protection Act 2023 (NDPA)
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#1C2420] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-[#5E6B64]">Effective Date: January 2026</p>

          <div className="mt-8 space-y-6 rounded-[12px] border border-[#E2DACC] bg-white p-6 text-sm leading-relaxed text-[#5E6B64] sm:p-8">
            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">1. Data Controller</h2>
              <p className="mt-2">
                Olat Realtors and Construction (“we”, “our”, “us”), located at {address}, is the
                Data Controller responsible for personal data collected through this website in
                compliance with the Nigeria Data Protection Act 2023 (NDPA).
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">
                2. Personal Information We Collect
              </h2>
              <p className="mt-2">
                When you book a viewing, request a consultation, submit a property listing, or
                contact us, we collect only information necessary to assist you: full name,
                Nigerian or international phone number, email address, preferred contact channel,
                budget range, timeline, and enquiry notes.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">
                3. Lawful Basis &amp; Purpose of Processing
              </h2>
              <p className="mt-2">
                We process your data based on your explicit consent and our legitimate obligation to
                respond to real estate enquiries, schedule inspections, carry out property due
                diligence, and communicate requested updates. We never sell or rent your personal
                details to third-party marketers.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">
                4. Data Retention &amp; Security
              </h2>
              <p className="mt-2">
                Your enquiry records are stored in encrypted databases protected by strict Row
                Level Security (RLS) access controls restricted to authorized Olat Realtors staff.
                We retain enquiry data only for as long as necessary to fulfill your request or
                comply with Nigerian statutory record-keeping rules.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">
                5. Your Rights Under the NDPA 2023
              </h2>
              <p className="mt-2">
                You have the right to request access to your personal data, correction of
                inaccurate records, withdrawal of consent, or deletion of your enquiry details. To
                exercise any of these rights, contact our Data Protection Desk at{' '}
                <a href={`mailto:${email}`} className="font-medium text-[#0F3D2E] underline">
                  {email}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
