import type { Metadata } from "next";
import Link from "next/link";
import {
  ContactLines,
  type LegalSection,
  LegalPage,
} from "@/components/legal/legal-page";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "The terms for using the Food Pharmer Health in Schools website and programme.",
};

/*
 * Plain-English terms of use. Have them checked by a lawyer before launch,
 * and update site.legalUpdated (src/config/site.ts) whenever they change.
 */

const us = site.legalName;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms apply to this website and to Label Padhega India, the
          Health in Schools programme run by {us} (&ldquo;we&rdquo;,
          &ldquo;us&rdquo;). By creating an account or using the website, you
          agree to them. Our{" "}
          <Link href={site.routes.privacy}>Privacy Policy</Link> explains how we
          handle personal data.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Who can sign up, and your account",
    body: (
      <ul>
        <li>
          Accounts are for adults (18 or over) who work at, or act for, a school
          in India.
        </li>
        <li>
          Please give true, up-to-date details. One account per person, and one
          account per mobile number.
        </li>
        <li>
          Keep your password to yourself. If you think someone else is using
          your account, tell us straight away.
        </li>
        <li>You&rsquo;re responsible for what is done with your account.</li>
      </ul>
    ),
  },
  {
    id: "schools",
    title: "Registering and joining a school",
    body: (
      <ul>
        <li>
          Register or join a school only if you work there or are authorised to
          act for it.
        </li>
        <li>
          If you give us a colleague&rsquo;s details, make sure they agree to us
          contacting them about the programme.
        </li>
        <li>
          A school&rsquo;s principal, vice principal or director can see who has
          joined their school and can ask us to remove anyone who
          shouldn&rsquo;t be there.
        </li>
        <li>
          Registering doesn&rsquo;t guarantee a place. Our team will call to
          confirm the details and plan the dates with you.
        </li>
      </ul>
    ),
  },
  {
    id: "programme",
    title: "The programme",
    body: (
      <>
        <p>
          There is no cost to schools, and no brand is ever promoted through the
          programme. We may change, pause or end parts of the programme, for
          example dates, materials or how training is run. If a change affects
          your school, we&rsquo;ll tell you in good time.
        </p>
      </>
    ),
  },
  {
    id: "materials",
    title: "Using our materials",
    body: (
      <>
        <p>
          The class video, activities, posters, parent pages, recipes,
          certificates and the rest of this website belong to {us} or the people
          who license them to us.
        </p>
        <p>
          <strong>You may</strong> use them at your school to teach the class,
          and share the parent QR code and pages with your students&rsquo;
          families.
        </p>
        <p>
          <strong>Please don&rsquo;t</strong> sell them, edit them, upload or
          post copies elsewhere, present them as your own, or use them to
          promote a brand or product, unless we agree in writing.
        </p>
      </>
    ),
  },
  {
    id: "health",
    title: "Health information",
    body: (
      <p>
        The programme teaches general food-label and nutrition awareness. It
        isn&rsquo;t medical or diet advice for any particular person. For a
        child with an allergy or a health condition, follow advice from their
        doctor. Before making a recipe, check every ingredient for allergies,
        and make sure children cook only with an adult.
      </p>
    ),
  },
  {
    id: "fair-use",
    title: "Fair use of the website",
    body: (
      <>
        <p>Please don&rsquo;t:</p>
        <ul>
          <li>
            give false details, or sign up for someone without their permission
          </li>
          <li>
            try to get into accounts or data that aren&rsquo;t yours, or test or
            break the website&rsquo;s security
          </li>
          <li>
            copy data from the website automatically, or create accounts with
            scripts or bots
          </li>
          <li>upload anything unlawful, offensive or harmful</li>
        </ul>
        <p>
          If an account breaks these terms, we may switch it off or remove it
          from a school. Where it&rsquo;s reasonable, we&rsquo;ll tell you why
          first.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    body: (
      <>
        <p>
          We work hard to keep the website accurate, safe and running, but we
          can&rsquo;t promise it will always be available or without mistakes.
          As far as the law allows, we aren&rsquo;t responsible for indirect
          losses, or for losses caused by events outside our control.
        </p>
        <p>
          Nothing in these terms limits any right you have, or any
          responsibility we have, that the law doesn&rsquo;t allow us to limit.
        </p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Closing your account",
    body: (
      <p>
        You can close your account at any time by writing to us. We&rsquo;ll
        delete your personal data as our{" "}
        <Link href={site.routes.privacy}>Privacy Policy</Link> explains.
      </p>
    ),
  },
  {
    id: "law",
    title: "Law and disputes",
    body: (
      <p>
        These terms are governed by the laws of India. If something goes wrong,
        please talk to us first; most problems can be sorted out quickly. If we
        can&rsquo;t agree, the courts of India will decide.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms as the programme grows. We&rsquo;ll change the
        date at the top, and tell you first by email or on your dashboard if a
        change matters to you.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <>
        <p>Questions about these terms? Get in touch:</p>
        <ContactLines />
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of use"
      summary={
        <>
          <p className="font-semibold text-ink">In short</p>
          <ul>
            <li>
              Sign up only for yourself, and register only a school you work at.
            </li>
            <li>There is no cost to schools, and no brand is ever promoted.</li>
            <li>
              Use our videos and materials at your school and with families;
              please don&rsquo;t sell, edit or re-post them.
            </li>
            <li>
              Our lessons are general nutrition education, not medical advice.
            </li>
          </ul>
        </>
      }
      sections={sections}
    />
  );
}
