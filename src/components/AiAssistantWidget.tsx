import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Mic,
  MicOff,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { AiKnowledgeItem, RouteId } from '../types/portal';
import { LEADERSHIP_PROFILES } from '../data/leadershipData';
import { OFFICIAL_ACTIVITY_PHOTOS } from '../data/galleryData';
import { DISTRICT_ICT_HUBS } from '../data/seedData';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  imagePreviewUrl?: string;
  citations?: { title: string; sourceLabel: string; sourceUrl: string }[];
  convDocId?: string | null;
  rating?: 'up' | 'down' | 'none';
  isError?: boolean;
}

interface AttachedImage {
  previewUrl: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  name: string;
}

async function compressImageForChat(file: File): Promise<AttachedImage> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Invalid image format.'));
    image.src = dataUrl;
  });

  const maxDim = 1200;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas not supported.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const mimeType: 'image/jpeg' = 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(mimeType, 0.85);
  const base64 = compressedDataUrl.replace(/^data:image\/jpeg;base64,/, '');

  return {
    previewUrl: compressedDataUrl,
    base64,
    mimeType,
    name: file.name,
  };
}

export function AiAssistantWidget() {
  const {
    language,
    settings,
    knowledgeBase,
    services,
    projects,
    news,
    startups,
    trainingPrograms,
    documents,
    aiOpen,
    setAiOpen,
    logAiConversation,
    rateAiConversation,
    navigate,
  } = usePortal();

  const bn = language === 'bn';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<AttachedImage | null>(null);
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<{ stop: () => void; abort?: () => void } | null>(null);
  const requestSeqRef = useRef(0);
  const activeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort?.();
      recognitionRef.current = null;
      activeAbortRef.current?.abort();
      activeAbortRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!aiOpen && recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setListening(false);
    }
  }, [aiOpen]);

  useEffect(() => {
    const welcomeText = bn ? settings.aiWelcomeBn : settings.aiWelcomeEn;
    setMessages((prev) => {
      if (prev.length === 0) {
        return [{ id: 'welcome', role: 'model', text: welcomeText }];
      }
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ id: 'welcome', role: 'model', text: welcomeText }];
      }
      return prev;
    });
  }, [bn, settings.aiWelcomeBn, settings.aiWelcomeEn]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, aiOpen]);

  // Dynamically hydrate developer info from live settings
  const resolvedKbItems = useMemo(() => {
    return knowledgeBase
      .filter((k) => k.isApproved)
      .map((item): AiKnowledgeItem => {
        if (item.id === 'kb-developer') {
          const dynamicBn = `${settings.developerDescriptionBn}\n• ডেভেলপার: ${settings.developerName}\n• এজেন্সি: ${settings.agencyName}\n• নির্মাণের তারিখ: ${settings.websiteCreationDate}\n• যোগাযোগ: ${settings.developerContact}\n• স্বীকৃতি: ${settings.footerCreditBn}`;
          const dynamicEn = `${settings.developerDescriptionEn}\n• Developer: ${settings.developerName}\n• Agency: ${settings.agencyName}\n• Creation Date: ${settings.websiteCreationDate}\n• Contact: ${settings.developerContact}\n• Credit: ${settings.footerCreditEn}`;
          return {
            ...item,
            contentBn: dynamicBn,
            contentEn: dynamicEn,
          };
        }
        return item;
      });
  }, [knowledgeBase, settings]);

  // Build live RAG context covering every portal domain: KB, leadership, gallery photos, e-services, projects, news, startups, training, docs, parks
  const ragContext = useMemo(() => {
    const kbChunks = resolvedKbItems.map((k) => ({
      title: [k.title, k.questionBn, k.questionEn].filter(Boolean).join(' | '),
      category: k.category,
      content: bn ? k.contentBn : k.contentEn,
      sourceLabel: k.sourceLabel || k.category,
      sourceUrl: k.sourceUrl || '#home',
    }));

    const leadershipChunks = LEADERSHIP_PROFILES.map((l) => ({
      title: `${l.nameEn} / ${l.nameBn} — ${l.designationEn} (${l.designationBn})`,
      category: 'Leadership & Governance',
      content: `${l.nameBn} (${l.nameEn}), ${l.designationBn} (${l.designationEn}), ${l.ministryBn} (${l.ministryEn}). ${l.bioBn} | ${l.bioEn} | ${(bn ? l.highlightsBn : l.highlightsEn).join(' ; ')}`,
      sourceLabel: bn ? 'নেতৃত্ব ও পরিচিতি' : 'Leadership & About',
      sourceUrl: '#about',
    }));

    const galleryChunks = OFFICIAL_ACTIVITY_PHOTOS.map((p) => ({
      title: `${p.titleEn} / ${p.titleBn}`,
      category: `Photo Gallery · ${p.categoryEn}`,
      content: `[${p.dateLabel}] ${p.captionBn} | ${p.captionEn}`,
      sourceLabel: bn ? 'ফটো গ্যালারি' : 'Photo Gallery',
      sourceUrl: '#home',
    }));

    const serviceChunks = services
      .filter((s) => s.isPublished)
      .map((s) => ({
        title: `${s.titleEn} / ${s.titleBn}`,
        category: 'E-Service',
        content: `${s.descriptionBn} | ${s.descriptionEn} Eligibility: ${s.eligibilityBn} / ${s.eligibilityEn}. Docs: ${s.requiredDocs.join(', ')}`,
        sourceLabel: bn ? 'ই-সেবা পোর্টাল' : 'E-Services Portal',
        sourceUrl: '#services',
      }));

    const projectChunks = projects
      .filter((p) => p.isPublished)
      .map((p) => ({
        title: `${p.titleEn} / ${p.titleBn}`,
        category: 'ICT Project',
        content: `${p.descriptionBn} | ${p.descriptionEn} Status: ${p.status}, Progress: ${p.progress}%, District: ${p.district}.`,
        sourceLabel: bn ? 'প্রকল্প ও অগ্রগতি' : 'Projects Portal',
        sourceUrl: '#projects',
      }));

    const newsChunks = news
      .filter((n) => n.isPublished)
      .map((n) => ({
        title: `${n.titleEn} / ${n.titleBn}`,
        category: `News · ${n.category}`,
        content: `[${n.publishDate}] ${n.summaryBn} | ${n.summaryEn}`,
        sourceLabel: bn ? 'সংবাদ ও নোটিশ' : 'News & Notices',
        sourceUrl: '#news',
      }));

    const startupChunks = startups
      .filter((st) => st.isPublished)
      .map((st) => ({
        title: `${st.name} (${st.sectorEn} / ${st.sectorBn})`,
        category: 'Startup Ecosystem',
        content: `District: ${st.district}, Stage: ${st.stage}. ${st.descriptionBn} | ${st.descriptionEn}`,
        sourceLabel: bn ? 'স্টার্টআপ পোর্টাল' : 'Startup Portal',
        sourceUrl: '#startup',
      }));

    const trainingChunks = trainingPrograms
      .filter((tr) => tr.isPublished)
      .map((tr) => ({
        title: `${tr.titleEn} / ${tr.titleBn}`,
        category: `Education · ${tr.type}`,
        content: `Provider: ${tr.provider}, Duration: ${tr.duration}, Deadline: ${tr.deadline}. ${tr.descriptionBn} | ${tr.descriptionEn}`,
        sourceLabel: bn ? 'শিক্ষা ও প্রশিক্ষণ' : 'Education & Training',
        sourceUrl: '#education',
      }));

    const hubChunks = DISTRICT_ICT_HUBS.map((hub) => ({
      title: `${hub.districtEn} / ${hub.districtBn} (${hub.divisionEn})`,
      category: 'Regional ICT Hub & Hi-Tech Park',
      content: `Hi-Tech Parks: ${hub.hiTechParksEn.join(', ')} (${hub.hiTechParksBn.join(', ')}). Training Centers: ${hub.trainingCentersDemo}, Startups: ${hub.startupsDemo}. ${hub.initiativesBn} | ${hub.initiativesEn}`,
      sourceLabel: bn ? 'উন্নয়ন মানচিত্র' : 'ICT Map',
      sourceUrl: '#home',
    }));

    const docChunks = documents
      .filter((d) => d.isPublic)
      .map((d) => ({
        title: `${d.titleEn} / ${d.titleBn}`,
        category: `Document · ${d.category}`,
        content: `${d.fileType} (${d.fileSizeLabel}): ${d.summary}`,
        sourceLabel: bn ? 'স্বচ্ছতা ও নীতিমালা' : 'Transparency',
        sourceUrl: '#transparency',
      }));

    return [
      ...kbChunks,
      ...leadershipChunks,
      ...galleryChunks,
      ...serviceChunks,
      ...projectChunks,
      ...newsChunks,
      ...startupChunks,
      ...trainingChunks,
      ...hubChunks,
      ...docChunks,
    ];
  }, [resolvedKbItems, services, projects, news, startups, trainingPrograms, documents, bn]);

  // Compact always-present snapshot of the portal (~1.6K chars) so every request stays fast and token-efficient
  const portalOverview = useMemo(() => {
    const leadershipLine = LEADERSHIP_PROFILES.map(
      (l) => `${l.order}. ${l.nameBn} (${l.nameEn}) — ${l.designationBn}`
    ).join('; ');

    const galleryLine = OFFICIAL_ACTIVITY_PHOTOS.map(
      (g, i) => `${i + 1}. ${g.titleBn} (${g.dateLabel})`
    ).join('; ');

    const servicesLine = services
      .filter((s) => s.isPublished)
      .map((s) => s.titleBn)
      .join(', ');

    const hubsLine = DISTRICT_ICT_HUBS.map(
      (h) => `${h.divisionBn}: ${h.hiTechParksBn.join(', ')}`
    ).join('; ');

    return [
      `PORTAL: ${settings.siteNameEn} | Agencies: BCC, DoICT, BHTPA, CCA`,
      `LEADERSHIP: ${leadershipLine}`,
      `GALLERY EVENTS (${OFFICIAL_ACTIVITY_PHOTOS.length}): ${galleryLine}`,
      `E-SERVICES (${services.filter((s) => s.isPublished).length}): ${servicesLine}`,
      `8 REGIONAL HUBS: ${hubsLine}`,
      `STARTUPS: ${startups.filter((s) => s.isPublished).map((s) => s.name).join(', ')}`,
    ].join('\n');
  }, [settings.siteNameEn, services, startups]);

  if (!settings.aiEnabled) {
    return null;
  }

  const normalizeQ = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[-–—_]/g, '')
      .replace(/[?.!।,;:]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const findLocalFallbackMatch = (queryText: string): {
    text: string;
    citations: { title: string; sourceLabel: string; sourceUrl: string }[];
  } | null => {
    const qNorm = normalizeQ(queryText);
    if (!qNorm) return null;

    const exact = resolvedKbItems.find(
      (k) =>
        (k.questionBn && normalizeQ(k.questionBn) === qNorm) ||
        (k.questionEn && normalizeQ(k.questionEn) === qNorm)
    );
    if (exact) {
      return {
        text: bn ? exact.contentBn : exact.contentEn,
        citations: [
          {
            title: exact.title,
            sourceLabel: exact.sourceLabel || exact.category,
            sourceUrl: exact.sourceUrl || '#home',
          },
        ],
      };
    }

    const tokens = qNorm.split(/[\s,?.!।;:/()]+/).filter((t) => t.length >= 2);
    let bestChunk: (typeof ragContext)[number] | null = null;
    let bestScore = 0;

    for (const chunk of ragContext) {
      const titleNorm = normalizeQ(`${chunk.title} ${chunk.category}`);
      const fullNorm = normalizeQ(`${chunk.title} ${chunk.category} ${chunk.content}`);
      let score = 0;
      for (const tok of tokens) {
        if (fullNorm.includes(tok)) {
          score += titleNorm.includes(tok) ? 3 : 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestChunk = chunk;
      }
    }

    if (bestChunk && bestScore >= 3) {
      return {
        text: bestChunk.content,
        citations: [
          {
            title: bestChunk.title,
            sourceLabel: bestChunk.sourceLabel,
            sourceUrl: bestChunk.sourceUrl,
          },
        ],
      };
    }

    return null;
  };

  const persistLogAsync = (msgId: string, question: string, answerText: string, unanswered: boolean) => {
    void logAiConversation({
      question,
      answerSnippet: answerText.slice(0, 500),
      language,
      unanswered,
    }).then((convDocId) => {
      if (convDocId) {
        setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, convDocId } : m)));
      }
    });
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: bn ? 'দয়া করে একটি বৈধ ছবির ফাইল (JPG/PNG/WebP) নির্বাচন করুন।' : 'Please select a valid image file (JPG/PNG/WebP).',
          isError: true,
        },
      ]);
      return;
    }
    try {
      const compressed = await compressImageForChat(file);
      setAttachedImage(compressed);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: bn ? 'ছবিটি প্রসেস করা যায়নি, অন্য ছবি দিয়ে চেষ্টা করুন।' : 'Could not process that image. Please try another.',
          isError: true,
        },
      ]);
    }
  };

  const sendMessage = async (textToSend?: string) => {
    const queryText = (textToSend ?? input).trim();
    if ((!queryText && !attachedImage) || sending) return;

    const currentImage = attachedImage;
    const displayText =
      queryText || (bn ? 'এই ছবিটি বিশ্লেষণ করে বিস্তারিত বলুন।' : 'Please analyze this image.');

    const priorHistory = settings.aiHistoryEnabled
      ? messages
          .filter((m) => m.id !== 'welcome' && !m.isError)
          .slice(-6)
          .map((m) => ({ role: m.role, text: m.text }))
      : [];

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: displayText,
      imagePreviewUrl: currentImage?.previewUrl,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setAttachedImage(null);
    setSending(true);

    const seq = ++requestSeqRef.current;
    const controller = new AbortController();
    activeAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 32000);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: queryText,
          language,
          history: priorHistory,
          ragContext,
          portalOverview,
          imageData: currentImage
            ? {
                base64: currentImage.base64,
                mimeType: currentImage.mimeType,
              }
            : undefined,
          settings: {
            aiNameBn: settings.aiNameBn,
            aiNameEn: settings.aiNameEn,
            aiInstructions: settings.aiInstructions,
            aiResponseLength: settings.aiResponseLength,
            developerName: settings.developerName,
            agencyName: settings.agencyName,
            developerDescriptionBn: settings.developerDescriptionBn,
            developerDescriptionEn: settings.developerDescriptionEn,
            websiteCreationDate: settings.websiteCreationDate,
            portfolioUrl: settings.portfolioUrl,
            developerContact: settings.developerContact,
            footerCreditBn: settings.footerCreditBn,
            footerCreditEn: settings.footerCreditEn,
          },
        }),
      });

      const rawText = await res.text();
      let data: {
        reply?: string;
        citations?: { title: string; sourceLabel: string; sourceUrl: string }[];
        unanswered?: boolean;
        error?: string;
      } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error('Invalid server response.');
      }

      if (!res.ok || !data.reply) {
        const serverErr = new Error(data.error || 'AI service request failed.');
        (serverErr as Error & { status?: number }).status = res.status;
        throw serverErr;
      }

      if (seq !== requestSeqRef.current) return;

      const modelId = `m-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: modelId,
          role: 'model',
          text: data.reply!,
          citations: data.citations || [],
          rating: 'none',
        },
      ]);
      persistLogAsync(modelId, displayText, data.reply, Boolean(data.unanswered));
    } catch (err: unknown) {
      if (seq !== requestSeqRef.current) return;
      if (err instanceof Error && err.name === 'AbortError') {
        const abortMessage = bn
          ? 'অনুরোধের সময়সীমা শেষ হয়েছে অথবা বাতিল করা হয়েছে। আবার চেষ্টা করুন।'
          : 'The request timed out or was cancelled. Please try again.';
        setMessages((prev) => [
          ...prev,
          { id: `err-${Date.now()}`, role: 'model', text: abortMessage, isError: true },
        ]);
        return;
      }
      const status = (err as Error & { status?: number })?.status;
      const errMessage = err instanceof Error ? err.message : '';

      // Only use local KB fallback for offline/network errors when no image is attached and confidence is high
      const canFallbackLocally = !currentImage && (!status || status >= 500);
      const localMatch = canFallbackLocally ? findLocalFallbackMatch(queryText) : null;

      if (localMatch) {
        const modelId = `m-${Date.now()}`;
        setMessages((prev) => [
          ...prev,
          {
            id: modelId,
            role: 'model',
            text: localMatch.text,
            citations: localMatch.citations,
            rating: 'none',
          },
        ]);
        persistLogAsync(modelId, displayText, localMatch.text, false);
      } else {
        const friendlyError =
          status === 429
            ? bn
              ? 'বর্তমান API Key-এর ফ্রি কোটা সীমা শেষ হয়েছে (429)। কিছুক্ষণ অপেক্ষা করুন অথবা Settings > Secrets থেকে বিলিং-সক্রিয় Gemini API Key যুক্ত করুন।'
              : 'Gemini API quota limit reached (429). Please wait briefly or select a billing-enabled API key in Settings > Secrets.'
            : status === 403 || status === 503
              ? bn
                ? 'এআই সার্ভিস কী কনফিগার করা নেই বা অনুমতি পাওয়া যায়নি। Settings > Secrets থেকে GEMINI_API_KEY যাচাই করুন।'
                : 'Gemini API key is missing or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.'
              : errMessage ||
                (bn
                  ? 'এই মুহূর্তে এআই সার্ভার থেকে উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
                  : 'Unable to reach the AI service right now. Please try again.');

        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'model',
            text: friendlyError,
            isError: true,
          },
        ]);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (activeAbortRef.current === controller) {
        activeAbortRef.current = null;
      }
      if (seq === requestSeqRef.current) {
        setSending(false);
      }
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleVoiceInput = () => {
    if (!settings.aiVoiceEnabled) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setMessages((prev) => [
        ...prev,
        {
          id: `v-${Date.now()}`,
          role: 'model',
          text: bn
            ? 'আপনার ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়।'
            : 'Voice input is not supported in this browser.',
          isError: true,
        },
      ]);
      return;
    }

    interface SpeechInstance {
      lang: string;
      interimResults: boolean;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
      abort?: () => void;
    }

    const recognition = new SpeechRecognitionCtor() as SpeechInstance;
    recognition.lang = bn ? 'bn-BD' : 'en-US';
    recognition.interimResults = false;
    recognitionRef.current = recognition;
    setListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) setInput(transcript);
    };
    recognition.onerror = () => {
      recognitionRef.current = null;
      setListening(false);
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setListening(false);
    };
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
    }
  };

  const handleCitationClick = (url: string) => {
    const clean = url.replace(/^[#/]+/, '') as RouteId;
    if (clean) {
      navigate(clean);
    }
  };

  return (
    <>
      {!aiOpen && (
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          aria-label={bn ? settings.aiNameBn : settings.aiNameEn}
          className="print:hidden fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 max-w-[calc(100vw-2rem)] flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full bg-[#006A4E] hover:bg-[#00553E] text-white shadow-xl border border-white/15 transition-transform hover:scale-[1.02]"
        >
          <Bot className="w-5 h-5 text-[#F4C542] shrink-0" />
          <span className="text-xs sm:text-sm font-semibold truncate">
            {bn ? settings.aiNameBn : settings.aiNameEn}
          </span>
        </button>
      )}

      {aiOpen && (
        <div
          role="dialog"
          aria-label={bn ? settings.aiNameBn : settings.aiNameEn}
          className="print:hidden fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[440px] h-[min(670px,86vh)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#102A43] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#006A4E] flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-[#F4C542]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold truncate">
                  {bn ? settings.aiNameBn : settings.aiNameEn}
                </h3>
                <p className="text-[11px] text-slate-300 truncate">
                  {bn ? 'পোর্টাল, বিশ্বজ্ঞান, ওয়েব সার্চ ও ছবি বিশ্লেষণ' : 'Portal, General Knowledge, Web Search & Vision'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  requestSeqRef.current += 1;
                  activeAbortRef.current?.abort();
                  activeAbortRef.current = null;
                  setSending(false);
                  setMessages([
                    {
                      id: 'welcome',
                      role: 'model',
                      text: bn ? settings.aiWelcomeBn : settings.aiWelcomeEn,
                    },
                  ]);
                }}
                title={bn ? 'কথোপকথন মুছুন' : 'Clear conversation'}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setAiOpen(false)}
                aria-label={bn ? 'বন্ধ করুন' : 'Close'}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F7FAF8] dark:bg-slate-950">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#006A4E] text-white'
                      : msg.isError
                        ? 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-800 dark:text-red-200'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.imagePreviewUrl && (
                    <img
                      src={msg.imagePreviewUrl}
                      alt={bn ? 'সংযুক্ত ছবি' : 'Attached image'}
                      className="max-h-48 w-auto rounded-lg mb-2 object-contain bg-black/10"
                    />
                  )}
                  {msg.text}
                </div>

                {msg.role === 'model' && msg.id !== 'welcome' && !msg.isError && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 hover:text-[#006A4E] dark:hover:text-emerald-400"
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === msg.id ? (bn ? 'কপি হয়েছে' : 'Copied') : (bn ? 'কপি' : 'Copy')}</span>
                    </button>
                    {msg.convDocId && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            rateAiConversation(msg.convDocId!, 'up');
                            setMessages((prev) =>
                              prev.map((m) => (m.id === msg.id ? { ...m, rating: 'up' } : m))
                            );
                          }}
                          className={`p-1 rounded ${msg.rating === 'up' ? 'text-[#006A4E]' : 'hover:text-slate-800'}`}
                          aria-label="Helpful"
                        >
                          <ThumbsUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            rateAiConversation(msg.convDocId!, 'down');
                            setMessages((prev) =>
                              prev.map((m) => (m.id === msg.id ? { ...m, rating: 'down' } : m))
                            );
                          }}
                          className={`p-1 rounded ${msg.rating === 'down' ? 'text-[#D62828]' : 'hover:text-slate-800'}`}
                          aria-label="Not helpful"
                        >
                          <ThumbsDown className="w-3 h-3" />
                        </button>
                      </>
                    )}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="w-full flex flex-wrap gap-2.5 pt-0.5">
                        {msg.citations.slice(0, 4).map((cit, i) =>
                          cit.sourceUrl.startsWith('http') ? (
                            <a
                              key={i}
                              href={cit.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-[#006A4E] dark:text-emerald-400 underline hover:opacity-80"
                            >
                              <span>{cit.sourceLabel}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ) : (
                            <button
                              key={i}
                              type="button"
                              onClick={() => cit.sourceUrl && handleCitationClick(cit.sourceUrl)}
                              className="text-[11px] text-[#006A4E] dark:text-emerald-400 underline hover:opacity-80"
                            >
                              {cit.sourceLabel}
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-[#006A4E]" />
                <span>{bn ? 'উত্তর প্রস্তুত করা হচ্ছে...' : 'Preparing answer...'}</span>
              </div>
            )}
          </div>

          {/* Attached Image Preview */}
          {attachedImage && (
            <div className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={attachedImage.previewUrl}
                  alt={attachedImage.name}
                  className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                />
                <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                  {attachedImage.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                aria-label={bn ? 'ছবি সরান' : 'Remove image'}
                className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImagePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title={bn ? 'ছবি সংযুক্ত করুন' : 'Attach photo'}
              aria-label={bn ? 'ছবি সংযুক্ত করুন' : 'Attach photo'}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#006A4E] transition-colors"
            >
              <ImagePlus className="w-4 h-4" />
            </button>
            {settings.aiVoiceEnabled && (
              <button
                type="button"
                onClick={handleVoiceInput}
                aria-label={bn ? 'ভয়েস ইনপুট' : 'Voice input'}
                className={`p-2 rounded-lg transition-colors ${
                  listening
                    ? 'bg-[#D62828] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#006A4E]'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={bn ? 'যেকোনো প্রশ্ন লিখুন বা ছবি দিন...' : 'Ask anything or attach a photo...'}
              className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
            />
            <button
              type="submit"
              disabled={(!input.trim() && !attachedImage) || sending}
              aria-label={bn ? 'পাঠান' : 'Send'}
              className="p-2 rounded-lg bg-[#006A4E] text-white hover:bg-[#00553E] disabled:opacity-40 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
