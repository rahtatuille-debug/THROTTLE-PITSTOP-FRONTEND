import Link from "next/link";
import PageHero from "@/components/PageHero";
import { SHOP_LOCATION, SHOP_WHATSAPP, phoneHref, whatsappHref } from "@/lib/shop";

export const metadata = {
  title: "Privacy policy | Throttle Pitstop",
  description: "What Throttle Pitstop collects when you shop, book the workshop or make an account, why, and your rights under Kenya's Data Protection Act.",
};

// Keep this page true to what the site actually does. If a form, a cookie,
// a hosting provider or an email service changes, change this page too and
// update the date.
const UPDATED = "18 December 2026";

const SECTIONS = [
  ["who", "Who we are"],
  ["collect", "What we collect and why"],
  ["basis", "Why we're allowed to use it"],
  ["share", "Who sees it"],
  ["abroad", "Where it's stored"],
  ["keep", "How long we keep it"],
  ["security", "How we protect it"],
  ["rights", "Your rights"],
  ["storage", "Cookies and browser storage"],
  ["children", "Children"],
  ["changes", "Changes to this policy"],
];

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-throttle-line pt-10">
      <h2 className="font-display text-3xl leading-none tracking-wide text-throttle-ink md:text-4xl">{title}</h2>
      <div className="mt-6 space-y-4 font-body text-[15px] leading-relaxed text-throttle-ink/85">{children}</div>
    </section>
  );
}

function List({ children }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-throttle-orange">{children}</ul>;
}

function Table({ head, rows }) {
  return (
    <div className="-mx-6 overflow-x-auto px-6">
      <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b-2 border-throttle-ink">
            {head.map((h) => (
              <th key={h} scope="col" className="py-3 pr-4 font-semibold uppercase tracking-[0.12em] text-xs text-throttle-ink">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-throttle-line align-top">
              {row.map((cell, i) => (
                <td key={i} className={`py-3 pr-4 ${i === 0 ? "font-semibold text-throttle-ink" : ""}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const A = ({ href, children }) => (
  <a href={href} className="font-semibold text-throttle-ink underline decoration-throttle-orange decoration-2 underline-offset-2 hover:text-throttle-orange">
    {children}
  </a>
);

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Privacy" title="Your details," accent="looked after." watermark="SAFE" compactMobile>
        What we collect when you shop, book the workshop or make an account, why we need it, and what you can ask us to do with it.
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-14 md:py-20 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="lg:sticky lg:top-28">
            <p className="eyebrow">On this page</p>
            <ol className="mt-5 space-y-2 font-body text-sm">
              {SECTIONS.map(([id, title]) => (
                <li key={id}>
                  <a href={`#${id}`} className="text-throttle-grey hover:text-throttle-ink">{title}</a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="space-y-12 lg:col-span-8 lg:col-start-5">
          <div className="border-l-4 border-throttle-orange bg-throttle-cream px-6 py-5 font-body text-[15px] leading-relaxed text-throttle-ink">
            <p className="font-semibold">The short version</p>
            <p className="mt-2">
              We only ask for what we need to deliver your gear, look after your bike and run your account. We don&apos;t sell your
              details, we don&apos;t use advertising or tracking cookies, and you can see, correct or delete your details whenever you want.
            </p>
            <p className="mt-3 text-sm text-throttle-grey">Last updated {UPDATED}</p>
          </div>

          <Section id="who" title="Who we are">
            <p>
              Throttle Pitstop is a motorcycle gear shop and workshop at {SHOP_LOCATION.join(", ")}. We run this website and decide how
              the details you give us are used, so under Kenya&apos;s Data Protection Act, 2019 we are responsible for them (the
              &ldquo;data controller&rdquo;).
            </p>
            <p>
              For anything about your details, call or WhatsApp us on <A href={phoneHref(SHOP_WHATSAPP)}>{SHOP_WHATSAPP}</A>, or come
              to the shop, Monday to Saturday, 9am to 6pm.
            </p>
          </Section>

          <Section id="collect" title="What we collect and why">
            <Table
              head={["When you…", "We keep", "So that we can"]}
              rows={[
                [
                  "Order on WhatsApp (with or without an account)",
                  "The website keeps nothing. Checkout writes your order (the items, your name, phone number, delivery address, any notes, how you'd like to pay and, if signed in, the bike you picked) into a WhatsApp message, and it reaches us only if you send it. We keep that chat",
                  "Confirm the order, deliver it, take payment and help if something goes wrong",
                ],
                [
                  "Create an account",
                  "Your name, email, phone number (optional) and password. We store the password only in scrambled (hashed) form, so nobody here can read it. We also note when you joined and last signed in",
                  "Sign you in, show your bookings, and reset your password",
                ],
                [
                  "Save addresses",
                  "The name, phone number, address and directions for each one",
                  "Fill in checkout for you",
                ],
                [
                  "Add bikes to your garage",
                  "Make, model, year, nickname, number plate and your notes",
                  "Label your bookings and orders, and know what's coming into the workshop",
                ],
                [
                  "Book the workshop",
                  "The service, the day and time you asked for, your bike, your notes and your phone number. Staff add the agreed time, a message to you and internal notes",
                  "Plan the job, call you to confirm, and keep a record of the work",
                ],
                [
                  "Save gear (the heart)",
                  "Which products you saved",
                  "Show them to you later",
                ],
                [
                  "Use the site",
                  "Your IP address, to limit how often the sign-in and password forms can be tried. Our hosting providers also keep standard server logs",
                  "Keep accounts safe from password guessing and the site safe from abuse",
                ],
              ]}
            />
            <p>
              Orders and other messages you send us on WhatsApp are carried by WhatsApp (a Meta service) under its own privacy policy,
              as well as kept by us; calls go through your phone network. We use them only to answer you and fill your order.
            </p>
            <p>
              We don&apos;t take card details. Payment is in cash on delivery or by M-Pesa, which we arrange with you directly.
            </p>
            <p>We don&apos;t send marketing messages, and we don&apos;t use your details to build advertising profiles.</p>
          </Section>

          <Section id="basis" title="Why we're allowed to use it">
            <p>The Data Protection Act lets us use personal details only for a lawful reason. Ours are:</p>
            <List>
              <li><strong>To carry out what you asked for</strong>: delivering an order, booking the workshop, running your account.</li>
              <li><strong>Your consent</strong>, for optional things like adding a phone number, saving addresses and bikes, or saving gear. You can remove these at any time.</li>
              <li><strong>Legal duties</strong>, such as keeping sales records for tax.</li>
              <li><strong>Legitimate interests</strong> that don&apos;t override yours: keeping the site secure and stopping fraud.</li>
            </List>
          </Section>

          <Section id="share" title="Who sees it">
            <List>
              <li><strong>Our staff</strong>, only as far as their job needs: for example the workshop sees bookings and whoever packs your order sees the order.</li>
              <li><strong>Whoever delivers your order</strong>, who gets your name, phone number and delivery address.</li>
              <li>
                <strong>The companies that run the website for us</strong>: Vercel hosts the shop pages, Render runs the system behind
                them, and a database provider stores the data. An email provider sends password-reset and booking emails. They process
                your details only to provide that service to us.
              </li>
              <li>
                <strong>WhatsApp</strong>, which carries the orders and messages you send us.
              </li>
              <li><strong>Authorities</strong>, if the law requires us to share something, for example with the Kenya Revenue Authority or the police with a lawful request.</li>
            </List>
            <p>We never sell or rent your details to anyone.</p>
          </Section>

          <Section id="abroad" title="Where it's stored">
            <p>
              Our hosting and email providers, and WhatsApp, run servers outside Kenya, so your details may be stored or processed abroad. We use
              established providers that protect data with encryption and access controls, and we share only what&apos;s needed to run
              the site.
            </p>
          </Section>

          <Section id="keep" title="How long we keep it">
            <List>
              <li><strong>Your account</strong>, with its addresses, bikes and saved gear, stays until you close it.</li>
              <li>
                <strong>When you close your account</strong>, we delete your profile details, addresses, bikes and saved gear straight
                away, cancel any open bookings, and you can no longer sign in.
              </li>
              <li>
                <strong>Orders (our WhatsApp chats) and workshop bookings</strong> are business records. We keep them, with the name,
                phone number and address on them, for as long as we need them for accounting, tax and warranty purposes, then delete them.
              </li>
              <li><strong>IP addresses</strong> are used only to count recent attempts on sign-in and password forms, and aren&apos;t linked to your account.</li>
            </List>
          </Section>

          <Section id="security" title="How we protect it">
            <List>
              <li>The whole site uses an encrypted connection (HTTPS).</li>
              <li>Passwords are stored hashed, never in plain text.</li>
              <li>
                Your sign-in is kept in secure cookies that the page&apos;s own scripts can&apos;t read, and your other devices are
                signed out when you change your password or close your account.
              </li>
              <li>Sign-in is locked for a while after repeated wrong passwords.</li>
              <li>Only staff with an admin login can see customer details.</li>
            </List>
            <p>
              No system is perfectly secure. If something went wrong that put your details at risk, we would tell you and the Office of
              the Data Protection Commissioner as the law requires.
            </p>
          </Section>

          <Section id="rights" title="Your rights">
            <p>Under the Data Protection Act, 2019 you have the right to:</p>
            <List>
              <li>be told how your details are used (this page);</li>
              <li>get a copy of the details we hold about you;</li>
              <li>have wrong or out-of-date details corrected;</li>
              <li>have your details deleted, where we don&apos;t need to keep them by law;</li>
              <li>object to us using your details, or withdraw consent you gave;</li>
              <li>get your details in a form you can take elsewhere.</li>
            </List>
            <p>
              Most of this you can do yourself: edit your details, addresses and bikes, or close your account, from{" "}
              <Link href="/account/details" className="font-semibold text-throttle-ink underline decoration-throttle-orange decoration-2 underline-offset-2 hover:text-throttle-orange">Account details</Link>.
              For anything else, <A href={whatsappHref("Hi Throttle Pitstop, I have a question about my personal details.")}>WhatsApp us</A>{" "}
              or call {SHOP_WHATSAPP}. We may ask you to confirm who you are before we share or change anything.
            </p>
            <p>
              If you&apos;re unhappy with how we&apos;ve handled your details, please tell us first so we can put it right. You can also
              complain to the Office of the Data Protection Commissioner at <A href="https://www.odpc.go.ke">odpc.go.ke</A>.
            </p>
          </Section>

          <Section id="storage" title="Cookies and browser storage">
            <p>
              We use no advertising, analytics or tracking cookies. The site stores only what it needs to work:
            </p>
            <Table
              head={["Name", "What it's for", "How long"]}
              rows={[
                ["tp_access, tp_refresh", "Keeps you signed in (cookies, only when you sign in)", "14 minutes and 30 days, or until you sign out"],
                ["throttle-pitstop-cart", "What's in your bag (stored in your browser)", "Until you check out or clear it"],
                ["throttle-wishlist", "Gear you saved before signing in (stored in your browser)", "Until you sign in or clear it"],
                ["throttle-sound", "Whether you turned the engine sound on or off", "Until you clear it"],
                ["throttle-loading-screen-seen", "Shows the opening animation once per visit", "Until you close the tab"],
              ]}
            />
            <p>
              The map on our <Link href="/contact" className="font-semibold text-throttle-ink underline decoration-throttle-orange decoration-2 underline-offset-2 hover:text-throttle-orange">contact page</Link>{" "}
              is provided by Google Maps, which may set its own cookies when it loads. Google&apos;s privacy policy covers those.
            </p>
            <p>You can clear all of these in your browser settings at any time. The shop still works, but you&apos;ll be signed out and your bag will be emptied.</p>
          </Section>

          <Section id="children" title="Children">
            <p>
              Accounts are for adults (18 and over). We don&apos;t knowingly collect details from children. If you think a child has given
              us their details, contact us and we&apos;ll delete them.
            </p>
          </Section>

          <Section id="changes" title="Changes to this policy">
            <p>
              If we change how we use your details, we&apos;ll update this page and the date at the top. If it&apos;s a big change that
              affects your account, we&apos;ll tell you before it happens.
            </p>
          </Section>
        </article>
      </div>
    </>
  );
}
