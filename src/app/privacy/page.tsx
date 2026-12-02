import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../../components/atlas/SiteChrome';

export const metadata: Metadata = {
  title: 'Privacy policy',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPolicy() {
  return (
    <div className="atlas">
      <SiteHeader />

      <main className="wrap main">
        <article className="legal">
          <Link href="/" className="back">
            ← Back to the Atlas
          </Link>
          <p className="eyebrow">
            <span>Privacy policy</span>
            <span>Updated 2 Dec 2026</span>
          </p>
          <h1>How we handle your data</h1>
          <p className="lede">
            This privacy policy explains how the AI Atlas uses the personal data
            we collect from you when you use our website. The AI Atlas is a
            project by NorthWind Labs AB, St Olofsgatan 45 C, 521 31 Falköping,
            Sweden, named Our Company in the following text.
          </p>

          <section>
            <h2>What data do we collect?</h2>
            <p>Our Company collects the following data:</p>
            <ul>
              <li>Your email address, if you subscribe to the newsletter.</li>
              <li>Anonymous usage data if you browse our site.</li>
            </ul>
          </section>

          <section>
            <h2>How do we collect your data?</h2>
            <p>We collect and process data when you:</p>
            <ul>
              <li>Subscribe to our newsletter.</li>
              <li>Browse our site (anonymous data only).</li>
            </ul>
          </section>

          <section>
            <h2>How will we use your data?</h2>
            <p>Our Company collects your data so that we can:</p>
            <ul>
              <li>
                Email you with newsletter content or information about relevant
                products, services and updates.
              </li>
              <li>Analyse usage of the website.</li>
            </ul>
          </section>

          <section>
            <h2>How do we store your data?</h2>
            <p>
              Our Company securely stores your personal data on servers located
              in the European Union.
            </p>
            <p>
              We keep your newsletter subscription data until you unsubscribe
              from the newsletter.
            </p>
          </section>

          <section>
            <h2>What are your data protection rights?</h2>
            <p>
              Our Company would like to make sure you are fully aware of all of
              your data protection rights. Every user is entitled to the
              following:
            </p>
            <ul className="rights">
              <li>
                <b>The right to access.</b> You have the right to request Our
                Company for copies of your personal data.
              </li>
              <li>
                <b>The right to rectification.</b> You have the right to request
                that Our Company correct any information you believe is
                inaccurate. You also have the right to request Our Company to
                complete the information you believe is incomplete.
              </li>
              <li>
                <b>The right to erasure.</b> You have the right to request that
                Our Company erase your personal data, under certain conditions.
              </li>
              <li>
                <b>The right to restrict processing.</b> You have the right to
                request that Our Company restrict the processing of your
                personal data, under certain conditions.
              </li>
              <li>
                <b>The right to object to processing.</b> You have the right to
                object to Our Company&apos;s processing of your personal data,
                under certain conditions.
              </li>
              <li>
                <b>The right to data portability.</b> You have the right to
                request that Our Company transfer the data that we have
                collected to another organization, or directly to you, under
                certain conditions.
              </li>
            </ul>
            <p>
              If you make a request, we have one month to respond to you. If you
              would like to exercise any of these rights, please contact us at
              our email:{' '}
              <a href="mailto:contact@aiatlas.eu">contact@aiatlas.eu</a>
            </p>
          </section>

          <section>
            <h2>Privacy policies of other websites</h2>
            <p>
              The AI Atlas website contains links to other websites. Our privacy
              policy applies only to our website, so if you click on a link to
              another website, you should read their privacy policy.
            </p>
          </section>

          <section>
            <h2>Changes to our privacy policy</h2>
            <p>
              Our Company keeps its privacy policy under regular review and
              places any updates on this web page. This privacy policy was last
              updated on 2 December 2026.
            </p>
          </section>

          <section>
            <h2>How to contact us</h2>
            <p>
              If you have any questions about Our Company&apos;s privacy policy,
              the data we hold on you, or you would like to exercise one of your
              data protection rights, please do not hesitate to contact us.
            </p>
            <p>
              Email us at:{' '}
              <a href="mailto:contact@aiatlas.eu">contact@aiatlas.eu</a>
            </p>
          </section>

          <section>
            <h2>How to contact the appropriate authority</h2>
            <p>
              Should you wish to report a complaint or if you feel that Our
              Company has not addressed your concern in a satisfactory manner,
              you may contact the Swedish Authority for Privacy Protection
              (IMY):
            </p>
            <dl className="contact">
              <dt>Phone</dt>
              <dd>+46 (0)8 657 61 00</dd>
              <dt>Email</dt>
              <dd>
                <a href="mailto:imy@imy.se">imy@imy.se</a>
              </dd>
              <dt>Address</dt>
              <dd>
                Integritetsskyddsmyndigheten, Box 8114, 104 20 Stockholm, Sweden
              </dd>
            </dl>
          </section>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
