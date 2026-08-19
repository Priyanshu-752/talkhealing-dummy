'use client';

import { FaExternalLinkAlt, FaShieldAlt, FaTimes } from 'react-icons/fa';
import { Button } from '@/components/ui/button';

export type ResearchSummaryDialogData = {
  id?: string | null;
  type?: string | null;
  title?: string | null;
  summary?: string | null;
  found?: string | null;
  studied?: string | null;
  limitations?: string | null;
  source?: string | null;
  community?: string | null;
  researchLink?: string | null;
  research_link?: string | null;
};

export function ResearchSummaryDialog({
  summary,
  open,
  onClose,
  onShare,
  moderationContext,
}: {
  summary: ResearchSummaryDialogData | null;
  open: boolean;
  onClose: () => void;
  onShare?: () => void;
  moderationContext?: {
    label?: string;
    reason?: string;
    detail?: string;
  } | null;
}) {
  if (!open || !summary) return null;

  const sourceText = [summary.source, summary.community].filter(Boolean).join(' · ');
  const researchLink = summary.researchLink || summary.research_link || '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20231f]/45 p-2 sm:p-4">
      <div className="max-h-[96vh] w-full max-w-[536px] overflow-y-auto rounded-[16px] bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#c96132]">{summary.type || 'Research explained'}</p>
            <h2 className="mt-2 text-[22px] font-bold leading-[1.25] tracking-[-0.02em] text-[#20231f] sm:text-[23px]">
              {summary.title || 'Research summary'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close summary"
            className="mt-4 rounded-full p-1.5 text-[#20231f] hover:bg-[#eef2e8]"
            onClick={onClose}
          >
            <FaTimes size={18} />
          </button>
        </div>

        <p className="mt-4 rounded-[14px] bg-[#eef3e9] p-5 text-[15px] leading-6 text-[#59625b]">
          {summary.summary || 'No plain-language summary has been added yet.'}
        </p>

        {moderationContext && (
          <div className="mt-4 rounded-[12px] border border-[#f0ded4] bg-[#fff8f4] p-4 text-sm leading-6 text-[#8b563e]">
            {/* <p className="font-bold text-[#a96747]">{moderationContext.label || 'Reported issue'}</p> */}
            <span className="font-bold">Reason: </span>{moderationContext.reason}
            {/* {moderationContext.detail && <p className="mt-1">{moderationContext.detail}</p>} */}
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {[
            ['What the researchers found', summary.found],
            ['Who was studied', summary.studied],
            ['Limitations to keep in mind', summary.limitations],
            ['Source and community', sourceText],
          ].map(([label, text]) => (
            <div key={label} className="min-h-[138px] rounded-[10px] border border-[#e1e5de] p-4">
              <p className="text-sm font-bold text-[#20231f]">{label}</p>
              <p className="mt-3 text-sm leading-5 text-[#687068]">{text || 'Not added yet.'}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-1.5 rounded-[8px] bg-[#eef3e9] px-4 py-3 text-xs leading-5 text-[#59625b]">
          <FaShieldAlt size={15} className="mt-0.5 shrink-0 text-[#59625b]" />
          <span>This summary is for informational support only and is not medical guidance.</span>
        </div>

        <div className="mt-5 flex flex-col justify-end gap-2 sm:flex-row">
          {researchLink && (
            <Button type="button" variant="outline" asChild>
              <a href={researchLink} target="_blank" rel="noreferrer">
                <FaExternalLinkAlt size={16} />
                Open source
              </a>
            </Button>
          )}
          <Button type="button" variant={onShare ? 'outline' : 'default'} onClick={onClose}>
            Close
          </Button>
          {onShare && (
            <Button type="button" onClick={onShare}>
              Share research
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
