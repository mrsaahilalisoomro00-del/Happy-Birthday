import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  ExternalLink,
  Facebook,
  Instagram,
  MessageCircle,
  Plus,
  Sparkles,
} from 'lucide-react';

interface ShareSurpriseScreenProps {
  surpriseId: string;
  recipientName: string;
  onCreateAnother: () => void;
  onOpenRecipientPage: (id: string) => void;
}

export function ShareSurpriseScreen({
  surpriseId,
  recipientName,
  onCreateAnother,
  onOpenRecipientPage,
}: ShareSurpriseScreenProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [instagramNotice, setInstagramNotice] = useState(false);

  const shareUrl = `${window.location.origin}/birthday/${surpriseId}`;
  const whatsappText = `Hey! Someone has created a special birthday surprise for you! 🎁 Open this link and discover your surprise! ❤️ ${shareUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    shareUrl
  )}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleInstagramShare = async () => {
    const caption = `Hey! Someone has created a special birthday surprise for you! 🎁 Open this link and discover your surprise! ❤️\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(caption);
      setInstagramNotice(true);
      window.setTimeout(() => setInstagramNotice(false), 4500);
    } catch {
      // Ignore
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Birthday Surprise for ${recipientName}`,
          text: 'Hey! Someone has created a special birthday surprise for you! 🎁',
          url: shareUrl,
        });
      } catch {
        // User cancelled native share sheet
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16"
    >
      <div className="glass-card rounded-3xl p-7 sm:p-11 text-center relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-gradient-to-r from-rose-200/50 via-amber-100/55 to-purple-200/50 blur-3xl"
        />

        <div className="relative z-10">
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-rose-400 to-purple-500 text-white flex items-center justify-center shadow-lg">
            <Sparkles className="w-7 h-7" />
          </div>

          <p className="text-sm font-medium text-plum-600 mb-2">
            Surprise Link Ready
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-plum-950 text-balance mb-3">
            {recipientName}&rsquo;s Birthday Page Is Live!
          </h1>
          <p className="text-sm sm:text-base text-plum-800/80 max-w-xl mx-auto mb-8">
            Share this unique link below. When {recipientName} opens it, they will see
            only the magical opening surprise screen—never the creator dashboard.
          </p>

          {/* Unique Link Box */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-2.5 rounded-2xl bg-white/90 border border-rose-200 shadow-xs mb-8">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Unique birthday surprise URL"
              onClick={(e) => e.currentTarget.select()}
              className="flex-1 px-3 py-2 text-xs sm:text-sm font-mono text-plum-950 bg-transparent focus:outline-none truncate"
            />
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-plum-950 hover:bg-plum-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Social Share Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-8">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: '#25D366' }}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => void handleInstagramShare()}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              style={{
                background:
                  'linear-gradient(135deg, #f58529 0%, #dd2a7b 55%, #8134af 100%)',
              }}
            >
              <Instagram className="w-4 h-4" />
              <span>Share on Instagram</span>
            </button>

            <a
              href={facebookHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: '#1877F2' }}
            >
              <Facebook className="w-4 h-4" />
              <span>Share on Facebook</span>
            </a>
          </div>

          {instagramNotice && (
            <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-plum-950">
              Link and birthday message copied! Open Instagram Stories, Bio, or Direct
              Messages and paste to share.
            </div>
          )}

          {/* Action Links */}
          <div className="pt-6 border-t border-rose-200/70 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenRecipientPage(surpriseId)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white shadow-md transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                background: 'linear-gradient(135deg, #d9467a 0%, #a855f7 100%)',
              }}
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Recipient Surprise Page</span>
            </button>

            <button
              type="button"
              onClick={onCreateAnother}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-plum-950 bg-white border border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create Another Surprise</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
