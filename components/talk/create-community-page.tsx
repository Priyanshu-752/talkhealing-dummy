'use client';

import { FormEvent, useEffect, useState } from 'react';
import { FaCheck, FaChevronLeft, FaImage, FaShieldAlt } from 'react-icons/fa';
import { observer } from 'mobx-react-lite';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useStores } from '@/models';
import { LoginRequiredDialog } from './login-required-dialog';
import { showToast } from './toast-message';

const steps = ['Basics', 'Discoverability', 'Safety & posting', 'Review'];
const topics = ['Heart Health', 'Diabetes Support', 'Cancer Care', 'Mental Wellbeing', 'Chronic Pain', 'Caregiving', 'Other'];
const defaultGuidelines = '1. Share your experience, not a diagnosis for someone else.\n2. Respect different treatments and recovery timelines.\n3. Protect private information and report harmful content.';

type Props = { onCancel: () => void };

export const CreateCommunityPage = observer(({ onCancel }: Props) => {
  const { communityStore, userStore } = useStores();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [visibility, setVisibility] = useState<'Public' | 'Private'>('Public');
  const [keywords, setKeywords] = useState('');
  const [guidelines, setGuidelines] = useState(defaultGuidelines);
  const [reviewFirstPost, setReviewFirstPost] = useState(true);
  const [reviewResearch, setReviewResearch] = useState(true);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    if (!userStore.is_logged_in) setLoginOpen(true);
  }, [userStore.is_logged_in]);

  const validBasics = Boolean(name.trim() && topic && description.trim() && file);
  const validDiscoverability = Boolean(visibility && keywords.trim());
  const validSafety = Boolean(guidelines.trim());
  const canContinue =
    step === 0 ? validBasics : step === 1 ? validDiscoverability : step === 2 ? validSafety : validBasics && validDiscoverability && validSafety;

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    setMessage('');
    if (step < 3) {
      if (step === 0 && !validBasics) {
        setMessage('Add a name, topic, description, and image to continue.');
        return;
      }
      if (step === 1 && !validDiscoverability) {
        setMessage('Add search keywords to continue.');
        return;
      }
      if (step === 2 && !validSafety) {
        setMessage('Add community guidelines to continue.');
        return;
      }
      setStep((current) => current + 1);
      return;
    }

    if (!canContinue) {
      setMessage('Complete all required details before creating the community.');
      return;
    }

    const formData = new FormData();
    formData.append('community_name', name.trim());
    formData.append('description', description.trim());
    formData.append('commmunity_type', visibility);
    formData.append('guidelines', guidelines.trim());
    formData.append('review_first_post', String(reviewFirstPost));
    formData.append('review_research_posts', String(reviewResearch));
    const authorId = userStore.loggedInUserData?.user?.id || userStore.userData?.id;
    if (authorId) formData.append('author', String(authorId));
    if (file) formData.append('community_img', file);

    setLoading(true);
    const result = await communityStore.postCommunity(formData);
    setLoading(false);
    if (result?.ok) {
      showToast('Community created.', 'success');
      router.push('/community');
    } else {
      const nextMessage = 'Unable to create community. Please check the details and try again.';
      setMessage(nextMessage);
      showToast(nextMessage, 'error');
    }
  };

  const goBack = () => {
    if (step === 0) onCancel();
    else setStep((current) => current - 1);
  };

  return (
    <>
      <main className="compact-create-ui mx-auto max-w-[1360px] px-4 pb-12 pt-5 sm:px-6 lg:px-6 lg:pt-7">
        <header className="flex items-center justify-between rounded-[20px] border border-[#dfe5d9] bg-white px-6 py-6 shadow-[0_7px_22px_rgba(36,53,39,0.04)] sm:px-8">
          <div>
            <h1 className="text-[30px] font-bold leading-tight tracking-[-0.03em] sm:text-[36px]">Create a community</h1>
            <p className="mt-2 text-[15px] text-[#687068]">Build a clear, safe patient-led space around one health experience.</p>
          </div>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        </header>

        <nav className="mt-5 grid gap-2 md:grid-cols-4" aria-label="Community creation steps">
          {steps.map((label, index) => (
            <button key={label} type="button" onClick={() => index <= step && setStep(index)} className={`flex h-16 !bg-white items-center gap-3 rounded-[14px] border px-4 text-left font-bold transition ${index === step ? 'border-[#277455] text-[#277455]' : 'border-[#dfe5d9] bg-white !text-[#687068]'}`}>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${index === step ? 'bg-[#0f5a3a] text-white' : 'bg-[#f0f2eb] text-[#7a827b]'}`}>{index + 1}</span>
              {label}
            </button>
          ))}
        </nav>

        <form onSubmit={submit} className="mt-5 rounded-[20px] border border-[#dfe5d9] bg-white p-6 shadow-[0_7px_22px_rgba(36,53,39,0.04)] sm:p-8">
          {step === 0 && <section>
            <StepHeading title="Name and purpose" description="Choose one specific health experience and explain who the community is for." />
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Community name"><Input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Life after cardiac surgery" /></Field>
              <Field label="Primary health topic"><Select value={topic} onChange={(event) => setTopic(event.target.value)}><option value="">Choose a topic</option>{topics.map((item) => <option key={item}>{item}</option>)}</Select></Field>
            </div>
            <Field label="Description" className="mt-4"><Textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the shared experience, questions, and support this space is for." className="min-h-32" /></Field>
            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-[12px] border border-dashed border-[#d9ddd2] p-4 text-sm font-bold">
              <span className="flex items-center gap-2 text-[#687068]">
                <FaImage size={18} />
                {file ? file.name : 'Add image'}
              </span>
              <Input type="file" accept="image/*" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
            </label>
          </section>}

          {step === 1 && <section>
            <StepHeading title="Discoverability" description="Choose who can find and join the community." />
            <div className="grid gap-3 md:grid-cols-2">
              <Choice selected={visibility === 'Public'} onClick={() => setVisibility('Public')} title="Public" description="Anyone can read; signed-in members can join." />
              <Choice selected={visibility === 'Private'} onClick={() => setVisibility('Private')} title="Private" description="Only approved members can read and participate." />
            </div>
            <Field label="Search keywords" className="mt-5"><Input value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="rehabilitation, recovery, surgery" /></Field>
          </section>}

          {step === 2 && <section>
            <StepHeading title="Safety and posting" description="Set expectations before the first member joins." />
            <Field label="Community guidelines"><Textarea value={guidelines} onChange={(event) => setGuidelines(event.target.value)} className="min-h-32" /></Field>
            <CheckRow checked={reviewFirstPost} onChange={setReviewFirstPost} title="Review each new member’s first post" description="First contributions stay private until a moderator approves them." />
            <CheckRow checked={reviewResearch} onChange={setReviewResearch} title="Review research links" description="Research posts require source and structured summary fields." /></section>}

          {step === 3 && <section>
            <StepHeading title="Review your community" description="You become the first owner and can invite moderators after creation." />
            <div className="divide-y divide-[#edf0eb] border-y border-[#edf0eb]">{[['Name', name], ['Topic', topic], ['Description', description], ['Visibility', visibility], ['Ownership', 'You become the single community owner.']].map(([label, value]) => <div key={label} className="grid gap-2 py-4 sm:grid-cols-[200px_1fr]"><strong className="text-sm">{label}</strong><span className="text-sm text-[#687068]">{value}</span></div>)}</div>
            <p className="mt-5 flex items-center gap-2 rounded-[12px] bg-[#eef3e9] px-4 py-3 text-sm text-[#687068]"><FaShieldAlt className="text-[#277455]" /> Communities cannot present peer discussion as medical advice.</p>
          </section>}
        </form>

        <div className="mt-4 grid grid-cols-2 items-center gap-3">
          <div><Button type="button" variant="outline" onClick={goBack}><FaChevronLeft size={13} /> Back</Button></div>
          <div className="flex justify-end">
            <Button type="button" onClick={() => submit()} disabled={loading || !canContinue}>
              {step === 3 ? (loading ? 'Creating...' : 'Create community') : 'Continue'}
            </Button>
          </div>
        </div>
        {message && <p className="mt-3 text-sm text-[#963327]">{message}</p>}
      </main>
      <LoginRequiredDialog open={loginOpen} onClose={() => { setLoginOpen(false); onCancel(); }} />
    </>
  );
});

function StepHeading({ title, description }: { title: string; description: string }) { return <div className="mb-6"><h2 className="text-[27px] font-bold tracking-[-0.03em]">{title}</h2><p className="mt-2 text-[15px] text-[#687068]">{description}</p></div>; }
function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) { return <label className={`block text-sm font-bold ${className}`}><span className="mb-2 block">{label}</span>{children}</label>; }
function Choice({ selected, onClick, title, description }: { selected: boolean; onClick: () => void; title: string; description: string }) { return <button type="button" onClick={onClick} className={`flex items-start gap-4 rounded-[14px] border p-5 text-left ${selected ? 'border-[#91aa99]' : 'border-[#dfe5d9]'}`}><span className={`mt-1 h-4 w-4 rounded-full border ${selected ? 'border-[#277455] bg-[#277455] shadow-[inset_0_0_0_3px_white]' : 'border-[#9aa39b]'}`} /><span><strong className="block text-sm">{title}</strong><span className="mt-1 block text-xs font-normal text-[#687068]">{description}</span></span></button>; }
function CheckRow({ checked, onChange, title, description }: { checked: boolean; onChange: (value: boolean) => void; title: string; description: string }) { return <label className="flex cursor-pointer gap-4 border-b border-[#edf0eb] py-4"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1 h-5 w-5 accent-[#277455]" /><span><strong className="block text-sm">{title}</strong><span className="mt-1 block text-xs font-normal text-[#687068]">{description}</span></span><FaCheck className="sr-only" /></label>; }
