import type { Metadata } from "next";
import Link from "next/link";
import {
  ContactLines,
  type LegalSection,
  LegalPage,
} from "@/components/legal/legal-page";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What personal data Food Pharmer collects for the Health in Schools programme, why, who can see it, and your rights.",
};

/*
 * Written in plain English to follow India's Digital Personal Data Protection
 * Act, 2023. Have it checked by a lawyer before launch, and update
 * site.legalUpdated (src/config/site.ts) whenever it changes.
 */

const us = site.legalName;

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          {us} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) runs Label Padhega India,
          the Health in Schools programme on this website. Under India&rsquo;s
          Digital Personal Data Protection Act, 2023 (the DPDP Act), we are the
          &ldquo;data fiduciary&rdquo; for the personal data you give us here:
          we decide why and how it is used, and we are responsible for it.
        </p>
        <p>
          This policy covers this website and the programme. It does not cover
          other websites we link to, such as our Better for You picks.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <h3>When you sign up</h3>
        <ul>
          <li>Your name, email address and mobile number</li>
          <li>Your role at school, and the school name you type</li>
          <li>
            A password. Our login provider stores only a scrambled form of it;
            no one at {us} can see it.
          </li>
          <li>The date and time you agreed to this policy</li>
        </ul>
        <h3>When you register a school</h3>
        <ul>
          <li>
            The school&rsquo;s name, area, city, state and PIN code, board,
            language medium, approximate number of students, the classes taking
            part, preferred dates, and any notes you add
          </li>
          <li>
            The name, role, mobile number and email of the school&rsquo;s
            decision maker and Health Day coordinator, if they are not you
          </li>
        </ul>
        <h3>When you confirm your email or log in</h3>
        <ul>
          <li>
            A 6-digit code we send by email. We keep only a scrambled form of
            it, and it stops working after 10 minutes.
          </li>
          <li>Small cookies that keep you logged in</li>
        </ul>
        <h3>Automatically</h3>
        <ul>
          <li>
            When your school plays the class video: which account played it,
            when, and how much was played
          </li>
          <li>
            Basic technical records our hosting providers keep for security,
            such as your IP address, browser type and the time of a visit
          </li>
        </ul>
        <h3>What we don&rsquo;t collect</h3>
        <p>
          Students don&rsquo;t need accounts, and we don&rsquo;t ask for any
          personal data about children. Parents can use the{" "}
          <Link href={site.routes.parents}>For parents</Link> page and recipes
          without signing up. We don&rsquo;t collect payment details: there is
          no cost to schools.
        </p>
        <p>
          When a school makes certificates, the students&rsquo; names are typed
          into the page and the certificates are made on the teacher&rsquo;s own
          device. The names and the school logo are never sent to us or saved.
          We only record that certificates were made: for which school and class
          day, by which account, how many students attended, how many
          certificates and when.
        </p>
      </>
    ),
  },
  {
    id: "why",
    title: "Why we use it",
    body: (
      <>
        <p>We use your personal data only to run the programme:</p>
        <ul>
          <li>
            to create your account and confirm your email address is yours
          </li>
          <li>to link you to your school and keep your account secure</li>
          <li>
            to call, email or message you about your school&rsquo;s
            participation: teacher training, the class day, the parent QR code
            and certificates
          </li>
          <li>
            to count how many schools and staff take part, so we can plan and
            improve the programme
          </li>
          <li>to know whether your school&rsquo;s class took place</li>
          <li>to meet our legal duties</li>
        </ul>
        <p>
          We don&rsquo;t sell your data, show you advertising, or share it with
          food brands. No brand is ever promoted through the programme.
        </p>
      </>
    ),
  },
  {
    id: "consent",
    title: "Your consent",
    body: (
      <>
        <p>
          We use your personal data because you agree to it when you tick the
          box at sign-up. You can withdraw your consent at any time by writing
          to us (see <a href="#contact">Contact and grievances</a>). We will
          then close your account and stop contacting you. Withdrawing
          doesn&rsquo;t undo anything we did with your consent before that.
        </p>
        <p>
          <strong>Details of colleagues.</strong> If you give us the details of
          your principal, coordinator or another colleague, please tell them
          first and make sure they are happy for us to contact them about the
          programme. If they would rather we didn&rsquo;t, they can write to us
          and we&rsquo;ll remove their details.
        </p>
      </>
    ),
  },
  {
    id: "who-can-see",
    title: "Who can see your data",
    body: (
      <>
        <ul>
          <li>
            <strong>Our programme team</strong> can see everything you give us,
            so they can support your school.
          </li>
          <li>
            <strong>
              Your school&rsquo;s principal, vice principal or director
            </strong>{" "}
            can see the names and roles of staff who join your school on this
            website. They can&rsquo;t see your mobile number or email.
          </li>
          <li>
            <strong>Other staff looking for their school</strong> see only a
            school&rsquo;s name, area and city, never anyone&rsquo;s contact
            details.
          </li>
          <li>
            <strong>Companies that help us run the website</strong> process data
            only on our instructions and only to provide their service: Supabase
            (database and logins, stored in Seoul, South Korea), Vercel (website
            hosting), our email provider (to send login codes and programme
            emails), Mux (to play the class videos) and Google (to send meeting
            links for teacher training, and for the button that plays a class
            video on a TV, which loads a small Google program when the video
            opens).
          </li>
          <li>
            <strong>Authorities</strong>, if the law requires us to share it.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "storage",
    title: "Where it's stored and for how long",
    body: (
      <>
        <p>
          Our database is in Seoul, South Korea, so your data is stored outside
          India. Some of the companies above may also process data in other
          countries, as the DPDP Act allows.
        </p>
        <p>
          We keep your data while your account is open and the programme is
          running. If you ask us to delete it, or once it is no longer needed,
          we delete it within 30 days, unless the law requires us to keep
          something for longer. Sign-ups that were never confirmed are replaced
          when someone signs up again with the same number or email.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <>
        <ul>
          <li>
            Everything sent between your device and this website is encrypted.
          </li>
          <li>
            Contact details are kept apart from other school details and only
            our team can read them.
          </li>
          <li>Passwords and login codes are stored only in scrambled form.</li>
          <li>
            Only team members who need access to run the programme have it.
          </li>
        </ul>
        <p>
          If a data breach affects you, we will tell you and the Data Protection
          Board of India, as the law requires.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the DPDP Act, you can ask us to:</p>
        <ul>
          <li>
            tell you what personal data we hold about you and how we use it
          </li>
          <li>correct or complete anything that is wrong or out of date</li>
          <li>delete your data and close your account</li>
          <li>stop using your data, by withdrawing your consent</li>
          <li>
            let someone you nominate act for you if you die or are unable to act
          </li>
        </ul>
        <p>
          Write to us using the details below. We may ask you to confirm who you
          are. We aim to reply within 7 days, and to finish within 30 days.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <p>
        We use only the cookies needed to keep you logged in. While you fill in
        the sign-up form, your browser also saves your answers on your own
        device, so you don&rsquo;t lose them if the page reloads; they are
        cleared once you finish. We don&rsquo;t use advertising or tracking
        cookies.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Accounts are for adults (18 or over) who work at a school. Students take
        part in class with their teacher and never sign up. If you think a child
        has given us personal data, please tell us and we&rsquo;ll delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change this policy, we&rsquo;ll update the date at the top. If a
        change affects how we use your data in an important way, we&rsquo;ll
        tell you by email or on your dashboard first.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact and grievances",
    body: (
      <>
        <p>
          For any question, request or complaint about your personal data,
          contact our team. We will handle it as our grievance officer would
          under the DPDP Act.
        </p>
        <ContactLines />
        <p>
          If you&rsquo;re not happy with our answer, you can complain to the
          Data Protection Board of India.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy Policy"
      title="How we look after your data"
      summary={
        <>
          <p className="font-semibold text-ink">In short</p>
          <ul>
            <li>
              We collect only what we need to run the programme with your
              school: names, roles, contact details and school details.
            </li>
            <li>
              Only our team sees contact details. Your principal sees the names
              and roles of staff who join, not their numbers.
            </li>
            <li>
              We never sell your data, show ads, or share it with food brands.
            </li>
            <li>
              You can ask us to see, correct or delete your data at any time.
            </li>
          </ul>
        </>
      }
      sections={sections}
    />
  );
}
