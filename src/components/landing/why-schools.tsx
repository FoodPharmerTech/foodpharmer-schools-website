import Image from "next/image";
import { TriangleShape } from "@/components/brand/food-shapes";
import { Container, Heading, Section } from "@/components/brand/layout";
import { why } from "@/content/landing";
import classroomSession from "../../../public/images/classroom-session.jpg";
import kidsThumbsUp from "../../../public/images/kids-thumbs-up.jpg";

export function WhySchools() {
  return (
    <Section tone="ink" aria-labelledby="why-title" className="overflow-hidden">
      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <Heading id="why-title" className="text-paper">
            Why schools sign up
          </Heading>
          <ul className="mt-10 space-y-8">
            {why.map((item) => (
              <li key={item.title} className="border-l-4 border-mustard pl-5">
                <h3 className="text-xl font-extrabold text-mustard font-display sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-lg text-paper/75">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative pb-10 sm:pb-16">
          <Image
            src={classroomSession}
            alt="Revant holding a juice pack while a student answers a question in a packed school hall"
            sizes="(min-width: 1024px) 45vw, 90vw"
            placeholder="blur"
            className="aspect-[16/10] w-full rotate-1 rounded-sticker-lg border-[3px] border-paper object-cover"
          />
          <Image
            src={kidsThumbsUp}
            alt="A room of smiling students giving a thumbs up with Revant"
            sizes="(min-width: 1024px) 22vw, 50vw"
            placeholder="blur"
            className="absolute bottom-0 left-4 aspect-[6/5] w-[48%] -rotate-3 rounded-sticker border-[3px] border-paper object-cover sm:left-8"
          />
          <TriangleShape className="absolute -top-6 right-6 size-14 rotate-6" />
        </div>
      </Container>
    </Section>
  );
}
