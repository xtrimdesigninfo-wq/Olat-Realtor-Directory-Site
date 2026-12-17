import { SeoHead } from '../components/SeoHead';
import { useSiteSettings } from '../hooks/use-data';

export default function TermsPage() {
  const { data: settings } = useSiteSettings();
  const cacNumber = settings?.cac_number || 'RC 1849203';

  return (
    <>
      <SeoHead
        title="Terms of Use | Olat Realtors and Construction"
        description="Terms governing the use of the Olat Realtors and Construction website, property listings, and advisory services."
      />

      <section className="bg-[#FAF7F2] py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B8925A]">
            Legal Terms
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-[#1C2420] sm:text-4xl">Terms of Use</h1>
          <p className="mt-2 text-sm text-[#5E6B64]">
            Olat Realtors and Construction ({cacNumber})
          </p>

          <div className="mt-8 space-y-6 rounded-[12px] border border-[#E2DACC] bg-white p-6 text-sm leading-relaxed text-[#5E6B64] sm:p-8">
            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">
                1. Property Listings &amp; Availability
              </h2>
              <p className="mt-2">
                All listings on this website undergo internal title and mandate screening prior to
                publication. Availability, pricing, and statutory fee schedules are subject to
                confirmation at the point of offer, as properties may be sold or leased between
                updates.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">
                2. Independent Legal &amp; Survey Verification
              </h2>
              <p className="mt-2">
                While Olat Realtors conducts due diligence checks and discloses title document
                types openly, buyers are encouraged to engage an independent Nigerian legal
                practitioner and registered surveyor prior to executing binding purchase agreements.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">
                3. Agency Fees &amp; Mandates
              </h2>
              <p className="mt-2">
                Agency and professional fees are disclosed transparently on property pages or in
                written mandate agreements before any inspection or commitment.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#1C2420]">4. Governing Law</h2>
              <p className="mt-2">
                These terms are governed by the laws of the Federal Republic of Nigeria.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
