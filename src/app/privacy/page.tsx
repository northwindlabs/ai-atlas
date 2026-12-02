import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy policy',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-[#0a0a0a] dark:to-[#121212]">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8">AI Atlas – Privacy Policy</h1>

        <div className="prose prose-lg dark:prose-invert max-w-none [&_a]:text-[var(--eu-blue)] dark:[&_a]:text-[var(--eu-yellow)] [&_a:hover]:underline">
          <p className="text-gray-700 dark:text-gray-300 mb-8">
            This privacy policy will explain how the AI Atlas uses the personal
            data we collect from you when you use our website. The AI Atlas is a
            project by NorthWind Labs AB, St Olofsgatan 45 C, 521 31 Falköping,
            Sweden, named Our Company in the following text.
          </p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              What data do we collect?
            </h2>
            <p className="mb-4">Our Company collects the following data:</p>
            <ul className="list-disc pl-6 mb-4">
              <li>
                Personal identification information (email address) if you
                create an account or subscribe to the newsletter.
              </li>
              <li>Anonymous usage data if you browse our site.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              How do we collect your data?
            </h2>
            <p className="mb-4">We collect data and process data when you:</p>
            <ul className="list-disc pl-6 mb-4">
              <li>Register on our website or subscribe to our newsletter</li>
              <li>Browse our site (anonymous data only).</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              How will we use your data?
            </h2>
            <p className="mb-4">
              Our Company collects your data so that we can:
            </p>
            <ul className="list-disc pl-6 mb-4">
              <li>Manage your account.</li>
              <li>
                Email you with newsletter content or information about relevant
                products, services and updates.
              </li>
              <li>Analyse usage of the website.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              How do we store your data?
            </h2>
            <p className="mb-4">
              Our Company securely stores your personal data on servers located
              in the European Union.
            </p>
            <p className="mb-4">
              Our Company will keep your account/subscription data until you
              contact us to terminate your account, or in case of a newsletter
              subscription, until you unsubscribe to the newsletter.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              What are your data protection rights?
            </h2>
            <p className="mb-4">
              Our Company would like to make sure you are fully aware of all of
              your data protection rights. Every user is entitled to the
              following:
            </p>
            <div className="space-y-4">
              <p>
                <strong>The right to access</strong> – You have the right to
                request Our Company for copies of your personal data. We may
                charge you a small fee for this service.
              </p>
              <p>
                <strong>The right to rectification</strong> – You have the right
                to request that Our Company correct any information you believe
                is inaccurate. You also have the right to request Our Company to
                complete the information you believe is incomplete.
              </p>
              <p>
                <strong>The right to erasure</strong> – You have the right to
                request that Our Company erase your personal data, under certain
                conditions.
              </p>
              <p>
                <strong>The right to restrict processing</strong> – You have the
                right to request that Our Company restrict the processing of
                your personal data, under certain conditions.
              </p>
              <p>
                <strong>The right to object to processing</strong> – You have
                the right to object to Our Company&apos;s processing of your
                personal data, under certain conditions.
              </p>
              <p>
                <strong>The right to data portability</strong> – You have the
                right to request that Our Company transfer the data that we have
                collected to another organization, or directly to you, under
                certain conditions.
              </p>
            </div>
            <p className="mt-4">
              If you make a request, we have one month to respond to you. If you
              would like to exercise any of these rights, please contact us at
              our email:{' '}
              <a
                href="mailto:contact@aiatlas.eu"
                className="text-[var(--eu-blue)] hover:underline"
              >
                contact@aiatlas.eu
              </a>
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              Privacy policies of other websites
            </h2>
            <p className="mb-4">
              The AI Atlas website contains links to other websites. Our privacy
              policy applies only to our website, so if you click on a link to
              another website, you should read their privacy policy.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              Changes to our privacy policy
            </h2>
            <p className="mb-4">
              Our Company keeps its privacy policy under regular review and
              places any updates on this web page. This privacy policy was last
              updated on 5 April 2025.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">How to contact us</h2>
            <p className="mb-4">
              If you have any questions about Our Company&apos;s privacy policy,
              the data we hold on you, or you would like to exercise one of your
              data protection rights, please do not hesitate to contact us.
            </p>
            <p className="mb-4">
              Email us at:{' '}
              <a
                href="mailto:contact@aiatlas.eu"
                className="text-[var(--eu-blue)] hover:underline"
              >
                contact@aiatlas.eu
              </a>
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">
              How to contact the appropriate authority
            </h2>
            <p className="mb-4">
              Should you wish to report a complaint or if you feel that Our
              Company has not addressed your concern in a satisfactory manner,
              you may contact the Swedish Authority for Privacy Protection, imy:
            </p>
            <div className="space-y-2">
              <p>
                <strong>Phone:</strong> +46 (0)8 657 61 00
              </p>
              <p>
                <strong>Email:</strong>{' '}
                <a
                  href="mailto:imy@imy.se"
                  className="text-[var(--eu-blue)] hover:underline"
                >
                  imy@imy.se
                </a>
              </p>
              <p>
                <strong>Address:</strong>
              </p>
              <p>
                Integritetsskyddsmyndigheten, Box 8114, 104 20 Stockholm, Sweden
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
