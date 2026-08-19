import Link from 'next/link';
import { FaArrowRight, FaBookOpen, FaHeartbeat, FaComments, FaShareAlt } from 'react-icons/fa';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LatestResearchPage as LatestResearchBrowsePage } from './latest-research-page';

const aboutSteps = [
  ['Create profile', 'Sign up, verify your account, and keep your patient profile ready.'],
  ['Join communities', 'Browse condition-specific spaces and connect with people who understand.'],
  ['Share experiences', 'Post stories, questions, images, and practical support for others.'],
  ['Stay informed', 'Follow resources and research updates around your health journey.'],
];

export function AboutPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <Badge>About TalkHealing</Badge>
        <h1 className="mt-4 text-4xl font-bold">A patient community for shared healing.</h1>
        <p className="mt-3 text-[#59625b]">
          TalkHealing helps patients share experiences, find disease communities, and support each other through honest conversations.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {aboutSteps.map(([title, text], index) => (
          <Card key={title} className="p-5">
            <p className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2e8] font-bold text-[#0f5a3a]">{index + 1}</p>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#59625b]">{text}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function ForumPage() {
  return <ListingPage title="Forum" subtitle="Questions and discussions from patients." icon={<FaComments />} items={['How do you manage medication side effects?', 'What helps during flare ups?', 'Caregiver tips for difficult weeks?', 'How to talk to family about diagnosis?']} />;
}

export function ExperiencePage() {
  return <ListingPage title="Experience sharing" subtitle="Stories from real health journeys." icon={<FaShareAlt />} items={['Finding strength after diagnosis', 'Small habits that helped recovery', 'What I wish I knew earlier', 'Learning to ask for help']} />;
}

export function LatestResearchPage() {
  return <LatestResearchBrowsePage />;
}

export function ResourcesPage() {
  return <ListingPage title="Resources" subtitle="Practical guides and links for patients." icon={<FaBookOpen />} items={['Preparing for your appointment', 'Tracking symptoms clearly', 'Medication checklist', 'Questions to ask your doctor']} />;
}

export function PostPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Card className="p-6 text-center">
        <FaHeartbeat className="mx-auto text-[#0f5a3a]" size={42} />
        <h1 className="mt-4 text-2xl font-bold">Create a post from Home</h1>
        <p className="mt-2 text-sm text-[#59625b]">The post composer is available on the home feed so it can stay connected to communities.</p>
        <Button className="mt-5" asChild>
          <Link href="/">Go to Home <FaArrowRight size={16} /></Link>
        </Button>
      </Card>
    </section>
  );
}

function ListingPage({ title, subtitle, icon, items }: { title: string; subtitle: string; icon: React.ReactNode; items: string[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#eef2e8] text-[#0f5a3a]">{icon}</span>
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-sm text-[#59625b]">{subtitle}</p>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <Card key={item} className="p-5">
            <h2 className="font-bold">{item}</h2>
            <p className="mt-2 text-sm leading-6 text-[#59625b]">A concise, patient-friendly overview with space to expand later.</p>
            <Button variant="ghost" className="mt-4 px-0 text-[#0f5a3a]">Know more <FaArrowRight size={16} /></Button>
          </Card>
        ))}
      </div>
    </section>
  );
}
